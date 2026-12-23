#!/usr/bin/env python3
"""Audit a WordPress WXR export locally; no network calls, no content upload."""
import argparse
import collections
import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit

def local(tag):
    return tag.rsplit("}", 1)[-1]

def child(node, name, namespace=None):
    for element in node:
        if local(element.tag) == name and (namespace is None or namespace in element.tag):
            return element.text or ""
    return ""

def audit(path):
    root = ET.parse(path).getroot()
    channel = root.find("channel")
    if channel is None:
        raise ValueError("No RSS channel found; expected a WordPress WXR XML export.")
    items = channel.findall("item")
    types = collections.Counter()
    statuses = collections.Counter()
    fields = collections.defaultdict(collections.Counter)
    taxonomies = collections.defaultdict(collections.Counter)
    routes = []
    seen = collections.Counter()
    warnings = []
    attachments = 0
    for item in items:
        kind = child(item, "post_type", "wordpress.org/export/") or "(unknown)"
        status = child(item, "status", "wordpress.org/export/") or "(unknown)"
        types[kind] += 1
        statuses[(kind, status)] += 1
        if kind == "attachment":
            attachments += 1
        if status != "publish" or kind in ("attachment", "nav_menu_item", "revision"):
            continue
        for elem in item:
            if local(elem.tag) == "postmeta":
                key = child(elem, "meta_key")
                if key:
                    fields[kind][key] += 1
            elif local(elem.tag) == "category":
                taxonomies[kind][elem.get("domain", "(unknown)")] += 1
        link = child(item, "link")
        url = urlsplit(link)
        if url.scheme not in ("https", "http") or not url.netloc:
            warnings.append({"type": kind, "id": child(item, "post_id"), "issue": "missing/invalid public URL"})
            continue
        route = url.path or "/"
        if url.query:
            route += "?" + url.query
            warnings.append({"route": route, "issue": "query-based URL requires explicit mapping"})
        seen[route] += 1
        routes.append({"type": kind, "route": route, "title": child(item, "title"), "host": url.netloc})
    return {
        "items_total": len(items),
        "post_types": dict(types),
        "status_counts": [{"type": k, "status": s, "count": n} for (k, s), n in sorted(statuses.items())],
        "attachment_records": attachments,
        "published_routes": sorted(routes, key=lambda r: (r["route"], r["type"])),
        "published_meta_key_counts": {k: dict(v) for k, v in fields.items()},
        "published_taxonomy_counts": {k: dict(v) for k, v in taxonomies.items()},
        "duplicate_routes": [p for p, n in sorted(seen.items()) if n > 1],
        "warnings": warnings,
        "limitations": [
            "No unpublished titles, post bodies, meta values, users or attachment binaries are emitted.",
            "WXR omits theme layouts, some settings and archives/category routes. Compare against live site and backups.",
            "Audit output is for local review; do not commit raw exports or confidential data.",
        ],
    }

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export", type=Path)
    args = parser.parse_args()
    try:
        print(json.dumps(audit(args.export), ensure_ascii=False, indent=2))
    except (OSError, ET.ParseError, ValueError) as error:
        print(f"Audit failed: {error}", file=sys.stderr)
        return 1
    return 0

if __name__ == "__main__":
    sys.exit(main())
