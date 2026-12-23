import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
const schema=z.object({
 path:z.string().startsWith('/'),sourceUrl:z.string().url(),title:z.string(),description:z.string(),canonical:z.string().url(),
 status:z.enum(['published','draft']),order:z.number(),featured:z.boolean(),categories:z.array(z.string()),seo:z.object({title:z.string(),description:z.string()}),
 sourceRobots:z.string(),ogImage:z.string(),wordpressId:z.number().optional(),date:z.string().optional(),modified:z.string().optional(),bodyClass:z.string(),stylesheets:z.array(z.string()),legacyHtml:z.string(),
 media:z.array(z.object({src:z.string(),alt:z.string(),width:z.number().nullable(),height:z.number().nullable()})),
 archiveItems:z.array(z.object({title:z.string(),url:z.string().optional(),categories:z.array(z.string()),cover:z.string().optional()}))
});
export const collections={
 projects:defineCollection({loader:glob({pattern:'*.json',base:'./src/content/projects'}),schema}),
 journal:defineCollection({loader:glob({pattern:'*.json',base:'./src/content/journal'}),schema}),
 pages:defineCollection({loader:glob({pattern:'*.json',base:'./src/content/pages'}),schema})
};
