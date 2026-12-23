# ATTRACTA — Astro static migration preview

`migration/astro-static` 上の WordPress → Astro 移行プレビューです。main の暫定サイトと、本番WordPress・DNS・メールは変更していません。

## 起動・検証

Node.js 24以降、npmを使用します（Cloud/Linux/macOS）。

```sh
npm ci
npm run dev -- --host 0.0.0.0 --port 3000
npm run build
npm run preview -- --host 0.0.0.0 --port 3000
npm test
npm exec tsc -- --noEmit
npm audit
```

`dev` と `preview` は同時に同じポートで起動しないでください。`npm test` はビルド済みの `dist/` と、起動中のプレビューを検査します。ブラウザ検証にはChromiumが必要です。既定の `/usr/bin/chromium` 以外では `CHROMIUM_PATH=/path/to/chromium npm test`、別ポートでは `PREVIEW_URL=http://127.0.0.1:4321 npm test` を使用します。Astroのテレメトリーはnpm scriptsで無効にしています。

Cloud環境でnpmキャッシュへの書込が制限される場合は `npm ci --cache /workspace/.npm-cache`。今回のCloudプレビューは標準ランチャーで起動しており、環境の復帰時にも再起動します。静的ビルドのプレビューなので、編集後は `npm run build` で反映します。

## 構成と編集

- `src/content/{projects,journal,pages}/*.json`: 公開済みコンテンツを分離したAstro Content Collections。
- `src/content.config.ts`: パス、公開状態、順序、PICK UP、カテゴリ、日付、SEO、画像とalt、移行用本文HTMLのスキーマ。
- `src/components/Header.astro` / `Footer.astro` / `shared.json`: 共通ヘッダー・フッター。
- `public/static.css` / `src/scripts/site.ts`: 共通の調整と静的サイト用の操作処理。
- `public/assets/`: 独立して保存した公開画像・動画・フォント・CSS。旧WordPressへ実行時アクセスしません。
- `src/data/redirects.json` / `public/_redirects`: 現行で確認した旧URL転送。両方を同期して編集します。
- `migration/PHASE1.md`: 調査結果・確認事項。
- `migration/verification.json`: 自動検証結果。

各JSONの `path` がURLです。Unicode、末尾スラッシュ、既存のslugを維持してください。タイトルと説明文は `seo`、画像の順序とaltは `media`、本文は `legacyHtml` に記録しています。既存の複雑なデザインを再現するため、現段階の本文と一覧はHTMLの移行スナップショットです。`media` や `order` 等の値を変えても本文・一覧を自動で再構成する段階には達していません。本文・一覧の変更は現在コード編集が必要です。

CMS・コード不要の編集画面は未導入です。Phase 3で構造化ブロックへの移行とKeystatic等の検証を実施します。`status: "draft"` はビルド対象から除外しますが、公開Gitリポジトリに下書きを保存すること自体は禁止です。公開済み内容のみをコミットしてください。

## 公開情報の再取得

```sh
npm run audit:public
```

このコマンドは公開サイトマップ・公開REST API・公開HTMLから取得し直し、生成したJSON・共有HTML・アセット・調査用JSONを更新します。手動の編集内容も上書きするため、必ず差分を確認してください。元レスポンスは `.cache/public/`（Git対象外）に保存します。最新状態を再調査する場合のみこのキャッシュを退避または削除します。現在のREST件数は100件未満です。100件以上になる場合はページネーションの実装が必要です。認証付きURLや管理画面・WXRをこのインポーターに渡さないでください。

公開WXRの完全照合は未実施です。既存の `migration/audit_wxr.py` は引き続きローカルの安全な保管場所で利用できます。生のWXR・バックアップ・認証情報・未公開画像をGitへ入れないでください。

## Cloudflareでのプレビュー公開手順（未実施）

1. `npm ci` → `npm run build` → 起動中プレビューで `npm test`。
2. 検証済みWranglerを使い、別のプレビューWorkerへ `wrangler deploy --config wrangler.jsonc`。認証は対話ログインまたはCIのSecretを使い、Gitへ保存しません。
3. `dist/_headers` のnoindex・CSP等、`dist/_redirects`、日本語URL、404、画像・動画のContent-Typeを実環境で検証。

この操作は今回は実施していません。有料契約・Cloudflareへのデプロイ・本番公開は事前確認後です。設定には本番ドメイン・route・DNS操作を含めていません。

`robots.txt`、各ページのrobots meta、`_headers` はプレビュー専用のnoindex設定です。本番化時に明示的に見直してください。本番のindex/noindexは `sourceRobots` を基準に個別確認し、一括でindexにしないでください。本番公開にはコンテンツの完全照合、連絡フォームの分離・認証・送信試験、SEO/構造化データ/サイトマップ、ライセンスと画像保管方針、ブラウザ間の最終承認が必要です。

CONTACTは現行フォームの外観を再現した送信不能なプレビューです。個人情報を送信するバックエンドはありません。PHP・WordPress・DB・管理画面を公開ビルドに含めません。
