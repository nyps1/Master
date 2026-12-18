#!/usr/bin/env python3
"""
Parse source_md/operating_system/[0-9]*.md into src/data/os_generated_sections.json.

Preserves all 10 chapters (p. 1–243), every ## section (plus substantive chapter
preambles with Mermaid mindmaps or exam outlines), PDF page ranges, Mermaid
diagrams, LaTeX math, exam-focus flags, and extracted master comparison appendices.
"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OS_MD_DIR = ROOT / "source_md" / "operating_system"
OUT_PATH = ROOT / "src" / "data" / "os_generated_sections.json"

CHAPTER_META = [
    ("00_導論與課程架構.md", "os-ch00", 0, "導論與課程架構", "OS 定位、聖經教材與四大管理架構"),
    ("01_Ch1_基本論述.md", "os-ch01", 1, "基本論述與系統類型", "OS 分層架構、目的與六大系統類型比較"),
    ("02_Ch2_IO運作方式與硬體資源保護.md", "os-ch02", 2, "I/O 運作與硬體保護", "Polling、Interrupted I/O、DMA 與 Dual-Mode 保護"),
    ("03_Ch3_OS服務元件與系統開發.md", "os-ch03", 3, "OS 服務、元件與架構", "System Calls、VM/JVM、Microkernel 與系統結構"),
    ("04_Ch4_Process與Thread管理.md", "os-ch04", 4, "Process 與 Thread 管理", "STD、PCB、CPU 排班、即時排班與多執行緒模型"),
    ("05_Ch5_Deadlock與處理方式.md", "os-ch05", 5, "Deadlock 與處理方式", "四必要條件、RAG、Banker's Algorithm 與死結偵測"),
    ("06_Ch6_Process同步.md", "os-ch06", 6, "Process 同步與通訊", "CS 問題、Peterson、硬體鎖、Semaphore、Monitor 與 IPC"),
    ("07_Ch7_Memory管理.md", "os-ch07", 7, "Memory 管理", "位址繫結、連續配置碎裂、Paging、TLB 與 Segmentation"),
    ("08_Ch8_Virtual_Memory.md", "os-ch08", 8, "Virtual Memory 虛擬記憶體", "Demand Paging、Page Fault、頁面替換、Thrashing 與 CoW"),
    ("09_Ch9_Disk與File管理.md", "os-ch09", 9, "Disk 與 File 管理", "磁碟存取時間、檔案配置、排班演算法、RAID 與保護"),
]

OS_KEYWORD_LEXICON = [
    "Multiprogramming", "Time-sharing", "Real-time", "SMP", "Cluster", "Spooling",
    "Polling", "Interrupt", "ISR", "DMA", "Cycle Stealing", "Dual Mode", "Privileged",
    "System Call", "Microkernel", "JVM", "Virtual Machine",
    "Process", "PCB", "STD", "Context Switch", "Dispatcher", "Scheduler", "fork",
    "FCFS", "SJF", "SRTF", "Round-Robin", "MLFQ", "HRRN", "Starvation", "Aging",
    "Rate-Monotonic", "EDF", "Thread", "Pthreads", "Thread Pool",
    "Deadlock", "RAG", "Banker", "Safe State", "Wait-For Graph", "Claim Edge",
    "Race Condition", "Critical Section", "Peterson", "Test-and-Set", "SWAP",
    "Semaphore", "Spinlock", "Producer-Consumer", "Reader-Writer", "Dining Philosophers",
    "Monitor", "Hoare", "Mesa", "Message Passing", "IPC",
    "Binding", "Dynamic Linking", "Fragmentation", "Compaction", "Paging", "TLB",
    "Page Table", "Inverted Page Table", "Segmentation",
    "Virtual Memory", "Demand Paging", "Page Fault", "Belady", "Stack Property",
    "FIFO", "OPT", "LRU", "Second Chance", "LFU", "MFU", "Thrashing", "Working Set",
    "Copy-on-Write", "TLB Reach",
    "Disk Access Time", "FAT", "Index Allocation", "i-node", "SSTF", "SCAN", "C-SCAN",
    "LOOK", "C-LOOK", "RAID", "Bootstrap", "Swap Space", "Consistency",
]

PAGE_COMMENT_RE = re.compile(r"<!--\s*PDF Page\s*(\d+)\s*-->")


def clean_title(raw: str) -> str:
    t = raw.strip()
    t = re.sub(r"`(\[★+\])`", r"\1", t)
    t = re.sub(r"^`+|`+$", "", t)
    t = re.sub(r"\s+", " ", t)
    return t.strip()


def format_page_range(pages: list[int], fallback: int) -> str:
    if not pages:
        return f"p. {fallback}"
    lo, hi = min(pages), max(pages)
    return f"p. {lo}" if lo == hi else f"p. {lo}–{hi}"


def extract_keywords(title: str, body: str) -> list[str]:
    hay = f"{title}\n{body}".lower()
    found = []
    for kw in OS_KEYWORD_LEXICON:
        if kw.lower() in hay:
            found.append(kw)
        if len(found) >= 6:
            break
    return found


def strip_markdown_for_preview(md: str) -> str:
    text = PAGE_COMMENT_RE.sub("", md)
    text = re.sub(r"```[\s\S]*?```", " ", text)
    text = re.sub(r"[#>*`|]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text[:220]


def build_prompt_markdown(title: str, page_label: str, body: str, keywords: list[str]) -> str:
    """Create a focused self-review prompt (outline + key questions) hiding full derivations."""
    subheadings = [
        re.sub(r"^#{3,4}\s*", "", ln.strip())
        for ln in body.splitlines()
        if re.match(r"^#{3,4}\s+", ln.strip())
    ]
    lines = [f"### 自我回想檢核：{title}", "", f"- **對應原筆記頁碼**：`{page_label}`"]
    if keywords:
        lines.append("- **核心關鍵字**：" + "、".join(f"`{k}`" for k in keywords))
    if subheadings:
        lines.append("")
        lines.append("#### 本節涵蓋子題（請先嘗試自行口述定義、推導或畫出架構圖）：")
        for sh in subheadings[:8]:
            lines.append(f"- {sh}")
    else:
        lines.append("")
        lines.append("請先嘗試自行回想本節的核心定義、公式推導、優缺點比較或常見考題陷阱，再展開完整筆記核對。")
    return "\n".join(lines)


def clean_body_markdown(md: str) -> str:
    """Replace raw HTML PDF page comments with subtle readable markers or clean newlines."""
    def repl(match: re.Match[str]) -> str:
        return f"\n\n<!-- page:{match.group(1)} -->\n"
    cleaned = PAGE_COMMENT_RE.sub(repl, md)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned).strip()
    return cleaned


def split_markdown_sections(raw_text: str) -> tuple[str, list[tuple[str, str]]]:
    """Split markdown by top-level ## headings while ignoring ## inside fenced code blocks."""
    lines = raw_text.splitlines()
    in_fence = False
    preamble_lines: list[str] = []
    sections: list[tuple[str, list[str]]] = []
    current_title: str | None = None
    current_lines: list[str] = []

    for line in lines:
        stripped = line.strip()
        if stripped.startswith("```"):
            in_fence = not in_fence

        if not in_fence and line.startswith("## "):
            if current_title is not None:
                sections.append((current_title, current_lines))
            current_title = line[3:].strip()
            current_lines = []
        else:
            if current_title is None:
                preamble_lines.append(line)
            else:
                current_lines.append(line)

    if current_title is not None:
        sections.append((current_title, current_lines))

    return "\n".join(preamble_lines), [(t, "\n".join(ls)) for t, ls in sections]


def main() -> None:
    chapters_out = []
    sections_out = []
    appendices_out = []
    global_order = 0

    for filename, ch_id, ch_num, ch_title, ch_subtitle in CHAPTER_META:
        path = OS_MD_DIR / filename
        raw = path.read_text(encoding="utf-8")

        all_pages = [int(p) for p in PAGE_COMMENT_RE.findall(raw)]
        ch_page_range = format_page_range(all_pages, 1)
        ch_mermaid_count = len(re.findall(r"```mermaid", raw))

        preamble, raw_sections = split_markdown_sections(raw)

        # Keep track of the running PDF page number so sections inherit the last seen page marker
        running_page = all_pages[0] if all_pages else 1

        chapter_items: list[tuple[str, str, int, list[int]]] = []

        # Include substantive chapter preambles (Mermaid mindmap or ### 本章綱要)
        pre_pages = [int(p) for p in PAGE_COMMENT_RE.findall(preamble)]
        if pre_pages:
            running_page = pre_pages[-1]
        if ("```mermaid" in preamble) or ("### " in preamble):
            # Strip H1 heading from preamble body
            pre_body = re.sub(r"^#\s+.*$", "", preamble, count=1, flags=re.MULTILINE).strip()
            if pre_body:
                chapter_items.append(("本章架構與考點總覽", pre_body, pre_pages[0] if pre_pages else running_page, pre_pages))

        for sec_title, sec_body in raw_sections:
            sec_pages = [int(p) for p in PAGE_COMMENT_RE.findall(sec_body)]
            start_page = running_page
            if sec_pages:
                # If a page marker appears near the very start of the section, start from it
                first_marker_pos = PAGE_COMMENT_RE.search(sec_body).start()
                if first_marker_pos < 80:
                    start_page = sec_pages[0]
                page_list = sorted(set([start_page] + sec_pages))
                running_page = sec_pages[-1]
            else:
                page_list = [running_page]
            chapter_items.append((sec_title, sec_body, start_page, page_list))

        ch_sec_count = 0
        for idx, (sec_title, sec_body, start_page, page_list) in enumerate(chapter_items, start=1):
            ch_sec_count += 1
            global_order += 1
            title_clean = clean_title(sec_title)
            page_label = format_page_range(page_list, start_page)
            has_mermaid = "```mermaid" in sec_body
            star_matches = re.findall(r"★+", f"{sec_title}\n{sec_body}")
            max_stars = max((len(s) for s in star_matches), default=0)
            has_example = bool(
                re.search(
                    r"(?:^|\n)#{3,4}\s*.*?(?:例|練習|Ex\b|計算)|<Ans>|例\s*\d+|計算例題",
                    f"{sec_title}\n{sec_body}",
                )
            )
            has_exam_focus = (max_stars >= 1) or has_example or ("[!IMPORTANT]" in sec_body)
            keywords = extract_keywords(title_clean, sec_body)
            full_md = f"## {title_clean}\n\n{clean_body_markdown(sec_body)}"
            prompt_md = build_prompt_markdown(title_clean, page_label, sec_body, keywords)

            sec_id = f"{ch_id}-sec-{idx:03d}"
            sections_out.append(
                {
                    "id": sec_id,
                    "order": global_order,
                    "chapter_id": ch_id,
                    "chapter_title": f"Ch{ch_num} {ch_title}" if ch_num > 0 else ch_title,
                    "code_label": f"Ch{ch_num} · §{idx:02d}",
                    "title": title_clean,
                    "page_label": page_label,
                    "source_file": filename,
                    "has_errata": has_exam_focus,
                    "has_supplement": has_mermaid,
                    "has_exam_focus": has_exam_focus,
                    "has_example": has_example,
                    "has_mermaid": has_mermaid,
                    "star_level": max_stars,
                    "keywords": keywords,
                    "problem_preview": strip_markdown_for_preview(sec_body),
                    "prompt_markdown": prompt_md,
                    "full_markdown": full_md,
                }
            )

            # Collect high-value summary / comparison / architecture overview sections as appendices
            is_appendix_candidate = (
                (ch_id == "os-ch00" and idx == 1)
                or (ch_id == "os-ch01" and "比較 system" in title_clean)
                or (ch_id == "os-ch04" and title_clean == "Summary")
                or (ch_id == "os-ch05" and "本章架構總覽" in title_clean)
                or (ch_id == "os-ch06" and "本章架構" in title_clean)
                or (ch_id == "os-ch07" and "比較表" in title_clean)
                or (ch_id == "os-ch09" and "本章架構總覽" in title_clean)
            )
            if is_appendix_candidate:
                appendices_out.append(
                    {
                        "id": f"os-app-{ch_id}",
                        "chapter_id": ch_id,
                        "source_file": filename,
                        "title": f"Ch{ch_num} {ch_title}：{title_clean}" if ch_num > 0 else f"導論：{title_clean}",
                        "markdown": full_md,
                    }
                )

        chapters_out.append(
            {
                "id": ch_id,
                "num": ch_num,
                "title": ch_title,
                "subtitle": ch_subtitle,
                "page_range": ch_page_range,
                "source_file": filename,
                "example_count": ch_sec_count,
                "mermaid_count": ch_mermaid_count,
            }
        )

    payload = {
        "total_examples": len(sections_out),
        "total_pages": 243,
        "total_mermaids": sum(c["mermaid_count"] for c in chapters_out),
        "chapters": chapters_out,
        "examples": sections_out,
        "appendices": appendices_out,
    }

    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"Generated {OUT_PATH.relative_to(ROOT)}: "
        f"{len(chapters_out)} chapters, {len(sections_out)} sections, "
        f"{payload['total_mermaids']} mermaids, {len(appendices_out)} appendices "
        f"({OUT_PATH.stat().st_size / 1024:.1f} KiB)"
    )
    for c in chapters_out:
        print(f"  {c['id']} | Ch{c['num']:02d} {c['title']} | {c['page_range']} | {c['example_count']} sections | {c['mermaid_count']} mermaids")


if __name__ == "__main__":
    main()
