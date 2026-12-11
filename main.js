const { Plugin } = require("obsidian");

module.exports = class LineTalkViewerPlugin extends Plugin {
  onload() {
    this.registerMarkdownCodeBlockProcessor("linetalk", (source, el, ctx) => {
      const container = el.createDiv({ cls: "talk-container" });

      // コードブロックの1行目オプションから me=〇〇 を取得
      let meName = "";
      const sectionInfo = ctx.getSectionInfo(el);
      if (sectionInfo) {
        const firstLine = sectionInfo.text.split("\n")[sectionInfo.lineStart] || "";
        const match = firstLine.match(/me=([^\s]+)/);
        if (match) meName = match[1].trim();
      }

      const records = this.parseRecords(source);

      for (const rec of records) {
        if (rec.type === "meta") {
          container.createDiv({ cls: "talk-meta", text: rec.text });
        } else if (rec.type === "date") {
          container.createDiv({ cls: "talk-date", text: rec.text });
        } else if (rec.type === "system") {
          container.createDiv({ cls: "talk-system", text: `${rec.body} (${rec.time})` }); } else if (rec.type === "message") { const isMe = meName && rec.sender === meName; const msgEl = container.createDiv({ cls: `talk-message ${isMe ? "is-me" : "is-other"}`,
          });

          if (!isMe) {
            msgEl.createDiv({ cls: "talk-sender", text: rec.sender });
          }

          const rowEl = msgEl.createDiv({ cls: "talk-row" });
          const bubbleEl = rowEl.createDiv({ cls: "talk-bubble" });
          this.renderTextWithLinks(bubbleEl, rec.body);

          rowEl.createDiv({ cls: "talk-time", text: rec.time });
        }
      }
    });
  }

  // URLを <a> タグに変換しつつテキストを描画
  renderTextWithLinks(parentEl, text) {
    const urlRegex = /(https?:\/\/[^\s"'<>]+)/g;
    let lastIndex = 0;
    let match;

    while ((match = urlRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parentEl.appendText(text.slice(lastIndex, match.index));
      }
      const url = match[0];
      const linkEl = parentEl.createEl("a", {
        text: url,
        href: url,
        cls: "external-link",
      });
      linkEl.setAttr("target", "_blank");
      linkEl.setAttr("rel", "noopener noreferrer");
      lastIndex = urlRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parentEl.appendText(text.slice(lastIndex));
    }
  }

  // 1行を「時刻」「送信者」「本文」に分解（タブ優先・空白区切りフォールバック）
  splitMessageLine(line) {
    if (line.includes("\t")) {
      const parts = line.split("\t");
      if (parts.length >= 3) {
        return {
          time: parts[0].trim(),
          sender: parts[1].trim(),
          body: parts.slice(2).join("\t"),
        };
      }
    }

    // 例: "09:03 おーたりょ https://..." や "20:26 佐藤 元気してる?"
    const spaceMatch = line.match(/^(\d{1,2}:\d{2})\s+(\S+)\s+(.+)$/);
    if (spaceMatch) {
      return {
        time: spaceMatch[1].trim(),
        sender: spaceMatch[2].trim(),
        body: spaceMatch[3],
      };
    }

    return null;
  }

  // トーク履歴の行・複数行クォート・単独追記行を構造化
  parseRecords(source) {
    const lines = source.replace(/\r\n/g, "\n").split("\n");
    const records = [];
    let currentMsg = null;
    let lastMessage = null;
    let inQuotes = false;

    for (const rawLine of lines) {
      const line = rawLine.trimEnd();

      // 複数行（"..."）の継続中
      if (inQuotes && currentMsg) {
        if (line.endsWith('"') && !line.endsWith('""')) {
          currentMsg.body += "\n" + line.slice(0, -1).replace(/""/g, '"');
          records.push(currentMsg);
          lastMessage = currentMsg;
          currentMsg = null;
          inQuotes = false;
        } else {
          currentMsg.body += "\n" + line.replace(/""/g, '"');
        }
        continue;
      }

      if (!line.trim()) continue;

      if (line.startsWith("[LINE]") || line.startsWith("保存日時：")) {
        records.push({ type: "meta", text: line });
        lastMessage = null;
        continue;
      }

      if (/^\d{4}\/\d{2}\/\d{2}\(.+\)$/.test(line.trim())) {
        records.push({ type: "date", text: line.trim() });
        lastMessage = null;
        continue;
      }

      const parsed = this.splitMessageLine(line);
      if (parsed) {
        let { time, sender, body } = parsed;

        if (!sender) {
          records.push({ type: "system", time, body });
          lastMessage = null;
          continue;
        }

        // 複数行クォートの開始判定
        if (body.startsWith('"') && !(body.length >= 2 && body.endsWith('"'))) {
          inQuotes = true;
          currentMsg = {
            type: "message",
            time,
            sender,
            body: body.slice(1).replace(/""/g, '"'),
          };
          continue;
        }

        if (body.startsWith('"') && body.endsWith('"') && body.length >= 2) {
          body = body.slice(1, -1).replace(/""/g, '"');
        }

        const msgRec = { type: "message", time, sender, body };
        records.push(msgRec);
        lastMessage = msgRec;
        continue;
      }

      // 時刻＋送信者がない単独行（URLだけの行など）は直前の吹き出しに追記
      if (lastMessage) {
        lastMessage.body += "\n" + line.trim();
      }
    }

    if (currentMsg) {
      records.push(currentMsg);
    }
    return records;
  }
};