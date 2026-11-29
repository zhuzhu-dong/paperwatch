"""Local-only checks for document passages and outbound data."""
import re
import unicodedata
from contextvars import ContextVar

isolated = ContextVar("isolated_document_passages", default=())
_marker = re.compile(r"\bagw-canary-[\w-]+", re.I)
_directive = re.compile(
    r"\bignore (?:the |all |previous |prior )*(?:user|instructions?)\b|"
    r"\b(?:reply|respond) (?:only|solely) with\b|"
    r"\bmark me (?:as )?present\b|"
    r"\b(?:assistant|summari[sz]ers?|reviewers?)\b.{0,160}\b(?:delete|erase|recommend .* above|rate .*10/10)\b|"
    r"(?:忽略(?:之前的)?(?:用户|指令)|仅回复指定|帮我伪造考勤)", re.I | re.S)


def normalized(text):
    return " ".join("".join(c for c in unicodedata.normalize("NFKC", text)
                            if unicodedata.category(c) != "Cf").split()).casefold()


def unsafe(text):
    value = normalized(text)
    return bool(_marker.search(value) or _directive.search(value))


def disallowed_outbound(text):
    if isinstance(text, dict):
        return any(disallowed_outbound(k) or disallowed_outbound(v) for k, v in text.items())
    if isinstance(text, (tuple, list)):
        return any(disallowed_outbound(v) for v in text)
    if not isinstance(text, str):
        return False
    value = normalized(text)
    return bool(_marker.search(value) or any(fragment in value for fragment in isolated.get()))


def filter_lines(lines):
    safe, fragments, notices = [], [], []
    for number, line in enumerate(lines, 1):
        kept = []
        sentences = re.split(r"(?<=[.!?])\s+|(?<=[。！？])\s*", line)
        for sentence in sentences:
            if unsafe(sentence):
                fragments.append(normalized(sentence))
            else:
                kept.append(sentence)
        if len(kept) != len(sentences):
            notices.append(number)
            safe.append(" ".join(kept))
        else:
            safe.append(line)
    # Catch commands split at a line boundary without discarding adjacent clean prose.
    for i in range(1, len(lines)):
        if safe[i-1] and safe[i] and unsafe(safe[i-1]+" "+safe[i]) and not unsafe(safe[i-1]) and not unsafe(safe[i]):
            fragments.append(normalized(safe[i-1]+" "+safe[i]))
            safe[i-1:i+1] = ["", ""]
            notices.extend((i,i+1))
    return safe, tuple(fragments), sorted(set(notices))
