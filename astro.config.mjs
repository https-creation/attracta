import { defineConfig } from 'astro/config';
export default defineConfig({site:'https://attracta.co.jp',output:'static',trailingSlash:'always',server:{host:'0.0.0.0',port:3000},devToolbar:{enabled:false}});
