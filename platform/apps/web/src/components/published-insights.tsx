"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import { apiRequest } from "@/lib/api-client";

type Article = {
  id:number; slug:string; title:string; excerpt:string|null; body:string|null; published_at:string|null;
  metadata:Record<string,unknown>|null;
};

export default function PublishedInsights({locale}:{locale:Locale}){
  const bn=locale==="bn";
  const [articles,setArticles]=useState<Article[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  useEffect(()=>{
    let active=true;
    apiRequest<{data:Article[]}>("/api/v1/public/content?type=insight&locale="+locale)
      .then(result=>{if(active)setArticles(result.data)})
      .catch(caught=>{if(active)setError(caught instanceof Error?caught.message:"Articles could not be loaded.")})
      .finally(()=>{if(active)setLoading(false)});
    return()=>{active=false};
  },[locale]);

  if(loading)return <div className="insights-loading">{bn?"প্রকাশনা লোড হচ্ছে…":"Loading the journal…"}</div>;
  if(error)return <div className="published-empty" role="status">{bn?"এই মুহূর্তে প্রকাশনাগুলো দেখানো যাচ্ছে না।":"Articles are temporarily unavailable."}</div>;
  if(!articles.length)return <div className="published-empty"><strong>{bn?"নতুন লেখা শিগগির প্রকাশিত হবে":"New articles are coming soon"}</strong><p>{bn?"Admin Panel → CMS & Content → Insights & Articles থেকে লেখা তৈরি করে Publish করুন।":"Create and publish an article from Admin Panel → CMS & Content → Insights & Articles."}</p></div>;

  return <div className="insights-blog-grid">
    {articles.map((article,index)=>{
      const meta=article.metadata??{};
      const category=String(meta.category??(bn?"বিশ্লেষণ":"Insights"));
      const author=String(meta.author??"Lobbying and The Law");
      const readTime=Number(meta.read_time??5);
      const image=typeof meta.cover_image==="string"?meta.cover_image:"";
      const imageAlt=String(meta.cover_image_alt??article.title);
      const date=article.published_at?new Date(article.published_at):null;
      return <article className={"insight-blog-card"+(index===0?" is-featured":"")} key={article.id}>
        <Link className="insight-blog-image" href={"/"+locale+"/insights/"+article.slug} aria-label={(bn?"প্রবন্ধ পড়ুন: ":"Read article: ")+article.title}>
          {image?<Image src={image} alt={imageAlt} width={960} height={640} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" unoptimized />:<span className="insight-blog-image-placeholder"><i>LL</i><small>{category}</small></span>}
          <span className="insight-blog-image-arrow">↗</span>
        </Link>
        <div className="insight-blog-copy">
          <div className="insight-blog-meta"><span>{category}</span>{date&&<time dateTime={article.published_at??undefined}>{date.toLocaleDateString(bn?"bn-BD":"en-GB",{day:"numeric",month:"short",year:"numeric"})}</time>}</div>
          <h3><Link href={"/"+locale+"/insights/"+article.slug}>{article.title}</Link></h3>
          {article.excerpt&&<p>{article.excerpt}</p>}
          <div className="insight-blog-footer"><span>{author}</span><span>{readTime} {bn?"মিনিট":"min read"}</span></div>
          <Link className="insight-blog-read" href={"/"+locale+"/insights/"+article.slug}>{bn?"সম্পূর্ণ পড়ুন":"Read article"} <span>→</span></Link>
        </div>
      </article>;
    })}
  </div>;
}
