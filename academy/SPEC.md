# IT Academy — Content Specification (v1)

Read this fully before writing any file. Output must be **valid UTF-8 JSON**, no comments,
no trailing commas, no markdown fences inside the files.

## Files

Write ONLY the files assigned to you, under:
`D:\NetOpsHub\source\app\src\main\assets\academy\articles\<CATEGORY_ID>.json`

Each file is a **JSON array** of article objects. Do not write any other file.

## Article object (all keys required)

```json
{
  "id": "NET-001",
  "category_id": "NET",
  "status": "review",
  "difficulty": "beginner",
  "reading_minutes": 6,
  "title": { "fa": "…", "en": "…" },
  "summary": { "fa": "…", "en": "…" },
  "symptoms": { "fa": ["…"], "en": ["…"] },
  "possible_causes": { "fa": ["…"], "en": ["…"] },
  "prerequisites": { "fa": ["…"], "en": ["…"] },
  "diagnostic_steps": { "fa": ["…"], "en": ["…"] },
  "commands": [
    {
      "shell": "cmd",
      "syntax": "ipconfig /all",
      "purpose": { "fa": "…", "en": "…" },
      "privilege": "user",
      "risk": "read",
      "expected": { "fa": "…", "en": "…" },
      "if_abnormal": { "fa": "…", "en": "…" },
      "next": { "fa": "…", "en": "…" }
    }
  ],
  "powershell_scripts": [],
  "msc_tools": ["ncpa.cpl"],
  "resolution_steps": { "fa": ["…"], "en": ["…"] },
  "verification": { "fa": ["…"], "en": ["…"] },
  "rollback": { "fa": ["…"], "en": ["…"] },
  "precautions": { "fa": ["…"], "en": ["…"] },
  "escalation": { "fa": "…", "en": "…" },
  "images": [
    { "file": "diagrams/lan-topology.svg", "caption": { "fa": "…", "en": "…" }, "illustrative": true }
  ],
  "references": [ { "title": "…", "url": "https://…" } ],
  "search_keywords": { "fa": ["…"], "en": ["…"] }
}
```

## Hard rules

1. **Bilingual parity**: every `fa` list and its `en` list must have the SAME length.
   Persian text is real Persian (not machine-transliterated English). English is natural English.
2. **Real commands only**. Never invent a cmdlet, flag or MSC file. If unsure, use a command
   you are certain exists (`ipconfig`, `ping`, `nslookup`, `Get-NetAdapter`, `Resolve-DnsName`,
   `Test-NetConnection`, `Get-DhcpServerv4Scope`, `Get-WinEvent`, `Get-Service`, `netstat`, …).
3. `shell` is exactly `"cmd"` or `"powershell"`.
4. `risk` is one of `read`, `low`, `medium`, `high`. Read-only diagnostics MUST be `read`.
   Any command that changes state must be `low`/`medium`/`high` and needs `privilege: "admin"`.
5. `privilege` is `user` or `admin`.
6. `status` is always `"review"` (content is technically reviewed, not executed on a live host).
7. `difficulty` is `beginner`, `intermediate` or `advanced`.
8. `reading_minutes` is an integer 4–15.
9. `powershell_scripts` may only contain IDs from this list:
   `PS-NET-01`, `PS-DNS-01`, `PS-DHCP-01`, `PS-AD-01`, `PS-SVC-01`, `PS-SEC-01`,
   `PS-PERF-01`, `PS-PRINT-01`, `PS-SRV-01`. Use `[]` if none applies.
10. `msc_tools` may only contain: `services.msc`, `eventvwr.msc`, `devmgmt.msc`,
    `diskmgmt.msc`, `compmgmt.msc`, `taskschd.msc`, `wf.msc`, `perfmon.msc`, `resmon.exe`,
    `gpedit.msc`, `lusrmgr.msc`, `certlm.msc`, `certmgr.msc`, `printmanagement.msc`,
    `ncpa.cpl`, `sysdm.cpl`, `appwiz.cpl`, `firewall.cpl`, `hdwwiz.cpl`, `timedate.cpl`.
11. `images` may only reference these files (or be `[]`):
    `diagrams/lan-topology.svg`, `diagrams/dhcp-dora.svg`, `diagrams/dns-resolution.svg`,
    `diagrams/ip-subnetting.svg`, `diagrams/vlan-routing.svg`, `diagrams/firewall-traffic.svg`,
    `diagrams/vpn-ipsec.svg`, `diagrams/windows-troubleshooting.svg`, `diagrams/wifi-channels.svg`,
    `diagrams/ospf-neighbors.svg`, `diagrams/print-spooler.svg`, `diagrams/perf-baseline.svg`.
12. `references` must be real, stable documentation URLs (learn.microsoft.com, RFC editor,
    vendor KB). 1–3 per article. No invented URLs.
13. No placeholder text. No "TODO", "lorem", "sample", "…" in the final file.
14. Article IDs must match the topics list exactly, one article per topic, in order.

## Length targets

- `summary`: 1–2 sentences each language.
- `symptoms`: 3–5 items.
- `possible_causes`: 3–5 items.
- `prerequisites`: 1–3 items.
- `diagnostic_steps`: 4–7 numbered-style items (write the text without numbers).
- `commands`: 2–5 items, each with `if_abnormal` and `next`.
- `resolution_steps`: 3–6 items.
- `verification`: 2–4 items.
- `rollback`: 1–3 items.
- `precautions`: 1–3 items.
- `search_keywords`: 4–8 items per language (include error codes and command names).

## Quality bar

Each article must let a technician answer: what to check → how to check it → which command →
what a normal result looks like → what an abnormal result means → what to do next → how to verify.
