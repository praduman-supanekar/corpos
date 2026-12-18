import { Link } from '@inertiajs/react';
import { Seo } from '@/components/store/seo';

type Post = { title: string; slug: string; excerpt: string; date: string | null };

export default function Blog({ posts }: { posts: Post[] }) {
    return (
        <div className="mx-auto max-w-3xl px-4 py-12">
            <Seo title="Stories" path="/blog" />
            <h1 className="text-3xl font-semibold tracking-tight">From the shop</h1>
            {posts.length === 0 && <p className="mt-6 text-sm text-[#5c6570]">No notes from the shop yet.</p>}
            <div className="mt-8 grid gap-8">
                {posts.map((post) => (
                    <article key={post.slug}>
                        <p className="text-xs text-[#8a7d70]">{post.date}</p>
                        <h2 className="mt-1 font-display text-3xl"><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
                        <p className="mt-2 text-sm leading-6 text-[#5c534c]">{post.excerpt}</p>
                    </article>
                ))}
            </div>
        </div>
    );
}
