#!/usr/bin/env python3

from __future__ import annotations

import argparse
import json
import subprocess
import sys
import time
from pathlib import Path
from typing import Any


REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_PROTOCOL = REPO_ROOT / 'src/protocols/unknown-crisis.v1.yaml'
WATCH_POLL_SECONDS = 0.2
WATCH_DEBOUNCE_SECONDS = 0.2


def resolve_protocol_path(raw_path: str) -> Path:
    cleaned = Path(raw_path[1:] if raw_path.startswith('@') else raw_path)
    if cleaned.exists():
        return cleaned

    repo_candidate = (REPO_ROOT / cleaned).resolve()
    if repo_candidate.exists():
        return repo_candidate

    return cleaned


def load_yaml_with_node(source: str) -> dict[str, Any]:
    node_script = r"""
import { readFileSync } from 'node:fs'
import { parse } from 'yaml'

const source = readFileSync(0, 'utf8')
const parsed = parse(source)
process.stdout.write(JSON.stringify(parsed))
"""

    try:
        completed = subprocess.run(
            ['node', '--input-type=module', '-e', node_script],
            input=source,
            text=True,
            capture_output=True,
            cwd=REPO_ROOT,
            check=True,
        )
    except FileNotFoundError as exc:
        raise RuntimeError('Node.js is required to parse YAML for this CLI.') from exc
    except subprocess.CalledProcessError as exc:
        stderr = exc.stderr.strip() if exc.stderr else ''
        message = 'Failed to parse protocol YAML.'
        if stderr:
            message = f'{message}\n{stderr}'
        raise RuntimeError(message) from exc

    try:
        parsed = json.loads(completed.stdout)
    except json.JSONDecodeError as exc:
        raise RuntimeError(f'Node parser returned invalid JSON: {exc}') from exc

    if not isinstance(parsed, dict):
        raise RuntimeError('Protocol YAML did not parse into an object.')

    return parsed


def escape_mermaid_text(text: Any) -> str:
    return str(text).replace('\\', '\\\\').replace('"', '\\"').replace('\r\n', ' ').replace('\n', ' ')


def build_mermaid(protocol: dict[str, Any]) -> str:
    nodes = protocol.get('nodes')
    if not isinstance(nodes, dict):
        raise RuntimeError('Protocol is missing a nodes map.')

    node_ids = list(nodes.keys())
    safe_ids = {node_id: f'n{index}' for index, node_id in enumerate(node_ids)}

    lines = ['flowchart TD']

    for node_id in node_ids:
        node = nodes[node_id]
        if not isinstance(node, dict):
            raise RuntimeError(f'Node "{node_id}" is not an object.')

        label = escape_mermaid_text(node_id)
        node_type = node.get('type')
        if node_type == 'question':
            lines.append(f'  {safe_ids[node_id]}{{"{label}"}}')
        elif node_type == 'terminal':
            lines.append(f'  {safe_ids[node_id]}(["{label}"])')
        else:
            lines.append(f'  {safe_ids[node_id]}["{label}"]')

    for node_id in node_ids:
        node = nodes[node_id]
        if not isinstance(node, dict):
            continue

        node_type = node.get('type')
        if node_type == 'question':
            options = node.get('options')
            if not isinstance(options, list):
                raise RuntimeError(f'Question node "{node_id}" is missing options.')

            for option in options:
                if not isinstance(option, dict):
                    raise RuntimeError(f'Question node "{node_id}" has an invalid option entry.')

                next_node_id = option.get('nextNodeId')
                if not isinstance(next_node_id, str) or next_node_id not in safe_ids:
                    raise RuntimeError(
                        f'Question node "{node_id}" references missing nextNodeId "{next_node_id}".'
                    )

                lines.append(f'  {safe_ids[node_id]} --> {safe_ids[next_node_id]}')

        elif node_type == 'action':
            next_node_id = node.get('nextNodeId')
            if isinstance(next_node_id, str) and next_node_id:
                if next_node_id not in safe_ids:
                    raise RuntimeError(
                        f'Action node "{node_id}" references missing nextNodeId "{next_node_id}".'
                    )

                lines.append(f'  {safe_ids[node_id]} --> {safe_ids[next_node_id]}')

    return '\n'.join(lines)


def render_protocol(protocol_path: Path) -> str:
    protocol = load_yaml_with_node(protocol_path.read_text(encoding='utf-8'))
    return build_mermaid(protocol)


def write_output(output_path: Path, content: str) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(f'{content}\n', encoding='utf-8')


def watch_protocol(protocol_path: Path, output_path: Path) -> None:
    last_seen_mtime: int | None = None
    pending_change_at: float | None = None
    last_error: str | None = None

    while True:
        try:
            current_mtime = protocol_path.stat().st_mtime_ns
        except FileNotFoundError:
            current_mtime = None

        now = time.monotonic()

        if current_mtime is None:
            message = f'Protocol file not found: {protocol_path}'
            if message != last_error:
                print(message, file=sys.stderr)
                last_error = message
            time.sleep(WATCH_POLL_SECONDS)
            continue

        if last_seen_mtime is None:
            last_seen_mtime = current_mtime
            time.sleep(WATCH_POLL_SECONDS)
            continue
        elif current_mtime != last_seen_mtime:
            last_seen_mtime = current_mtime
            pending_change_at = now

        if pending_change_at is not None and (now - pending_change_at) >= WATCH_DEBOUNCE_SECONDS:
            try:
                write_output(output_path, render_protocol(protocol_path))
                last_error = None
            except Exception as exc:  # pragma: no cover - watch loop keeps running on transient errors
                message = str(exc)
                if message != last_error:
                    print(message, file=sys.stderr)
                    last_error = message
            else:
                pending_change_at = None

        time.sleep(WATCH_POLL_SECONDS)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description='Render a protocol YAML file as a compact Mermaid flowchart.'
    )
    parser.add_argument(
        'protocol',
        nargs='?',
        default=str(DEFAULT_PROTOCOL),
        help=f'Protocol YAML path (default: {DEFAULT_PROTOCOL.relative_to(REPO_ROOT)})',
    )
    parser.add_argument(
        '-o',
        '--output',
        default=None,
        help='Write Mermaid to this file instead of stdout.',
    )
    parser.add_argument(
        '--watch',
        action='store_true',
        help='Watch the YAML file and rewrite the output after changes settle.',
    )

    args = parser.parse_args(argv)

    protocol_path = resolve_protocol_path(args.protocol)

    if not protocol_path.exists():
        print(f'Protocol file not found: {protocol_path}', file=sys.stderr)
        return 1

    output_path = Path(args.output) if args.output else (Path('flowchart.mmd') if args.watch else None)

    try:
        if args.watch:
            assert output_path is not None
            write_output(output_path, render_protocol(protocol_path))
            watch_protocol(protocol_path, output_path)
        else:
            content = render_protocol(protocol_path)
            if output_path is not None:
                write_output(output_path, content)
            else:
                print(content)
    except KeyboardInterrupt:
        return 0

    return 0


if __name__ == '__main__':
    raise SystemExit(main())
