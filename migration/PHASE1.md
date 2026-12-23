# Phase 1 — 現行公開サイト調査とPhase 2の実装記録

調査日: 2026-12-23。対象: https://attracta.co.jp/ のWordPress公開サイト。GitHub mainの暫定1ページサイトとは異なる。公開HTML、サイトマップ、認証不要のWordPress REST API、Chromiumによる1440 / 768 / 390px表示を確認した。WordPress管理画面、WXR、DB、非公開設定は確認していない。

## ページ構成・URL

| 区分 | 確認数 | 構造 |
|---|---:|---|
| 固定ページ | 8 | `/`, `/projects/`, `/journal/`, `/about/`, `/contact/`, `/villa-second-house-design/`, `/furniture-fee/`, `/renovation-改修/` |
| PROJECT | 19 | `/projects/{既存slug}/` |
| JOURNAL | 14 | `/journal/{既存slug}/` |
| カテゴリ・タグの追加プレビュー | 16 | `/category/{branding,product,space}/`、`/portfolio-category/{insights,news,reports}/`、公開記事からリンクされるタグ10件 |

全57コンテンツページを静的生成。確認した旧URLの転送7件と404も生成する。サイトマップのJOURNALは13件だが、RESTは14件。差分 `/journal/join-sankaku-fudosan/` は公開されており、robotsは **noindex, follow**。この意図を本番でも保持する必要がある。一覧はPICK UP2枠と通常12枠で、単純にREST件数とは一致しない。一覧の掲載順と重複関係は各JSONの `archiveItems` に保存した。非表示の理由を推測して変更していない。

完全なサイト全履歴ではない。サイトマップ外の過去ページ、全タグ、feed、検索、添付ページ、アーカイブの全ページネーションと独自リダイレクトはWXR・サーバー設定との照合が必要。今回の57ページは公開サイトマップと対象ページからのリンクで確認した範囲。

根拠: `public-inventory.json`（サイトマップ）、`public-metadata.json`（REST公開メタデータ）、`src/content/`（各ページのsourceUrl / path / canonical）。既存の7転送は `/project/` → `/projects/` と6件の旧ルート直下PROJECT URL → `/projects/.../`。転送表は `src/data/redirects.json`。

## デザイン

- 白背景、黒い本文、オレンジ色の画像ロゴとナビゲーション。現行のOtisブロックテーマと独自CSSに基づく。独自の配色・レイアウト変更は行わない。
- 共通ヘッダーは左側にロゴ、右側にPROJECT / ABOUT / CONTACT / JOURNAL。PCのPROJECT一覧ではヘッダー領域の下端y=170.25px。スマートフォンでは小さいロゴとメニューボタンに切り替わる。
- フッターは灰色の ©ΛTTRΛCTΛ inc. と「中央区日本橋のデザイン事務所」。TOPのPC下部には黒背景の大きなナビゲーションと会社住所・Instagramがある。
- TOP: PCは9枚の全画面写真スライダー、スタジオ紹介、SERVICEと5領域の紹介・画像、下部ナビ。現行スライダーは取得ごとに順序が変わる。移行では取得時の順序を固定している。
- TOPのモバイルは別構成。背景動画 `mv2.mp4` の上に画像文字のATTRACTA / PROJECT / ABOUT / CONTACT / JOURNALを大きく配置。上部580pxのスペーサーとリンク群、著作権を保持。初期画面の動画フレームは時刻で異なる。
- 表示の切替はResponsive Block Controlの320–739 / 740–979 / 980–1479 / 1480px以上。公開JS内の設定JSONからCSSを抽出し、JavaScriptへの依存を取り除いた。
- PROJECTは比率を保ったjustified配置。1440pxで左右24px、画像間15px、最初の行は幅約590pxと787px、高さ590px。390pxは幅342pxの1列。画像下にカテゴリ・タイトル。
- JOURNAL: PICK UPはPCで3列幅のうち2枠（約454px×363px）、通常は5列（約266px×355px、3:4）。768pxは2列、390pxは1列。PICK UPのスワイプ、通常一覧のカテゴリ切替を置換実装。
- 本文はOpen Sauce Sans（300 / 400 / 700）、一部システムフォント。日本語は端末のフォールバックにも依存。現行CSSにはAnonymous Pro、Actor、Zen Kaku Gothic Newも定義されるが、定義されていることと使用されていることは区別する。
- bodyの計算値は1440pxで27.2px / 行高40.8px、390pxで18.4737px / 行高27.7105px。ただし各ブロックに個別のサイズ指定があり、すべての本文がこの値になるわけではない。
- 各見出し・余白・画像位置の実測は `design-measurements.json`。画像のwidth/height/alt/掲載順は各ページJSONの `media`、CSSはハッシュ名で共有保存。
- 元CSSには閉じ括弧が不足するルールがある。シートを連結すると後続ルールに影響するため、元のシート境界を維持して読み込む。

## インタラクション

現行にはMetaSlider、Visual Portfolio、Animations for Blocks（AOS）、WordPress Navigation、Simple Lightbox、Lenis等のスクリプトがある。PHP/AJAX/jQueryに依存する実行コードをコピーせず、TypeScriptと標準APIでカルーセル、カテゴリフィルタ（元の `?vp_filter=` と履歴）、メニュー、画像dialog、スクロール時のヘッダー表示・revealを置換した。動きを減らす設定に対応する。TOPのwheelイベントによる強制スクロールの補間や、各プラグインのタイミングを完全に同一にしたものではない。タッチ実機・Safari等での最終比較は未実施。

## データ構造・分類

公開RESTのcustom post typeは `projects` と `journal`。どちらも `category` / `post_tag` と `portfolio_category` / `portfolio_tag` を持つ。PROJECTの公開カテゴリはbranding / product / space。JOURNALはINSIGHTS / NEWS / REPORTS、および一覧にspaceフィルタがある。分類はRESTのIDとslugを照合し、見た目やタイトルから推定しない。カテゴリ件数は投稿タイプ横断のためPROJECTだけの件数と同一視しない。

保存内容: WordPress ID、date/modified（元の文字列、タイムゾーンを推定して付与しない）、既存パス、タイトル、カテゴリ、一覧順、PICK UP、メディアの順序・alt・寸法、SEO、本文HTML。PROJECTの概要・クレジット・外部リンク・日英説明、JOURNALの見出し・本文・画像はHTMLとして保持する。元のカスタムフィールド名や登録仕様は公開HTMLだけでは確定できない。WXRで要照合。

現在は再現優先の移行スナップショットで、本文ブロック/クレジット/ギャラリーの編集用スキーマとCMS画面は未完成。一覧や本文は `order` / `media` の変更だけでは自動更新されない。Phase 3で構造化する。

## SEO

Yoast SEOのtitle / description / canonical / robots / OGP / Twitter card / JSON-LDを公開HTMLで確認。各JSONには元title / description / canonical / sourceRobots / ローカル化したOG画像を記録。プレビューは全ページnoindex,nofollow,noarchiveとrobots.txtのDisallow、Cloudflare用X-Robots-Tagを設定。プレビューのcanonicalは既存の本番URLを維持する。

公開時は元の個別noindexを尊重すること。JSON-LDの再構成、production sitemap、OG画像の絶対URL、日付・著者・構造化データ、Search Console、計測タグの採用は本番前の確認事項。プレビューにGoogle AnalyticsやWordPress用の計測スクリプトは含めていない。

## 欠損・確認事項

1. CCC本文の画像参照 `/wp-content/uploads/2024/09/a.jpg` と `d.jpg` は公開元が404。本文の画像2件を取得できないため、プレビューでは欠損を示すプレースホルダーを表示する。取得できた他の画像による推測代入はしない。元データの復旧・WXR/メディアバックアップとの照合が必要。
2. CONTACTはWPForms。名前・メール・会社/組織・問い合わせ内容・プライバシー同意の外観は保持したが、送信は無効。通知先、SMTP、スパム対策、保存先、同意文・個人情報保護方針の設定は管理画面で要確認。実送信はしていない。
3. 本文/一覧から読み取れないカスタムフィールド、非公開/予約投稿、サーバー側リダイレクト、SEO内部設定、プラグインの有効設定は未確認。公開画像・フォント等の利用条件も本番移行時に確認。
4. 画像・動画・フォントはコピー済みだが、公開用のサイズ最適化や別のメディア保管先の運用設計は今後。重いアニメーションWebPもある。原本バックアップは別途必要。
5. 管理画面は未導入。Keystaticは、公開サイトを純静的に保てるGitHub/localモードを候補にする。ただし公開リポジトリへ下書きを置けないため、先に非公開コンテンツリポジトリ、権限・認証、画像保管、プレビューと公開の分離、料金を検証する。今回CMSパッケージや認証機構は追加していない。

## Phase 2の検証と適用範囲

`verification.json` にビルド後のリンク・リソース・ブラウザ検証を記録。PC/タブレット/モバイルの代表ページを確認し、写真の拡大、フィルタ、履歴、メニュー、404を試験する。全ページのピクセル一致や全ブラウザ互換性を保証するものではない。プレビューを利用者が比較・承認できる状態とする。

公開ビルドは静的HTML/CSS/JSと公開アセットのみ。PHP、WordPress、DB、公開管理画面、認証情報は含めない。mainの暫定サイト、DNS、メール、有料サービス、本番公開には変更を加えていない。
