# 既存公開サイトからのスタイル・メディア

公開WordPressのHTML/CSS/画像/動画/フォントをデザイン再現のために移行した。取得元とローカル保存先は `asset-manifest.json`、ページの取得元は各Content Collectionの `sourceUrl` に記録する。CSSは元のライセンスコメントを保持する。

OtisテーマのCSSにはAutomattic / GPL v2 or laterの表記がある。WordPress Core、MetaSlider、Visual Portfolio、WPForms、Font Awesome等のCSS・アイコンフォントを含む。各製品のJavaScript、PHP、プラグインの管理用コードは公開ビルドへ移行していない。UI操作は `src/scripts/site.ts` で置き換えた。

写真・映像・ロゴ・アップロード済みフォントの権利関係は、公開サイトにあることだけでは確定できない。公開移行前に既存の契約・クレジット・フォントライセンスを管理者が照合する。ダウンロードしたアセットは原本バックアップの代替ではない。
