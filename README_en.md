# LineTalk Viewer

Render LINE chat exports as chat bubbles in Obsidian using ` ```linetalk ` code blocks.

![Screenshot](./assets/screenshot.png)

## Features

- Renders `linetalk` code blocks into chat bubbles, date pills, metadata lines, and system notifications
- Right-aligns your messages with `me=YourName`
- Supports tab-separated and space-separated log lines, quoted multi-line messages, and standalone URL lines
- Automatically converts `http://` and `https://` URLs into clickable links

## Usage

Write a `linetalk` code block in a note and specify your display name with `me=` if you want your messages on the right:

```markdown
```linetalk me=鈴木
[LINE] サンプルのトーク履歴
保存日時：2026/12/12 01:20


2026/12/11(金)
20:15	佐藤	今週末って予定ある？
20:22		鈴木が参加しました。
20:23	鈴木	土曜の午後なら空いてるよ！
20:24	鈴木	☎ グループ通話が開始されました。
20:25		グループ通話が終了しました。
20:30		山田が参加しました。
20:31	山田	お疲れ！自分も土曜なら行ける
20:35	佐藤	"じゃあ3人でランチ行こう
駅前の新しいカフェ気になってる"
20:36	佐藤	[https://example.com/cafe-menu](https://example.com/cafe-menu)
20:38	鈴木	いいね、そこ行こう！
20:40	山田	12時に改札集合で大丈夫？
20:42	鈴木	了解👍
20:45	佐藤	[写真]
20:46	鈴木	楽しみにしてる！
```
```

## Installation

### Manual

1. Download `manifest.json`, `main.js`, and `styles.css` from the [Releases](../../releases) page.
2. Create `<Vault>/.obsidian/plugins/linetalk-viewer/` and place the three files inside.
3. Reload Obsidian or toggle **LineTalk Viewer** on under **Settings -> Community plugins**.

### BRAT

1. Install and enable **BRAT** in Obsidian.
2. Add `[https://github.com/roota5666/obsidian-linetalk-viewer](https://github.com/roota5666/obsidian-linetalk-viewer)` as a beta plugin.

## License

MIT