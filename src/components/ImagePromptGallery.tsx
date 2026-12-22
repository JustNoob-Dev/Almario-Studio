import React, { useMemo, useState } from 'react';
import { ArrowRight, Eye, Image as ImageIcon, Search, Sparkles } from 'lucide-react';
import { IMAGE_PROMPT_EXAMPLES, IMAGE_EXAMPLE_CATEGORIES } from '../data/imagePromptExamples';
import { IMAGE_MODEL_BY_ID, type ImageModelId } from '../data/imageModels';
import { buildImagePrompt } from '../data/imagePromptEngine';
interface Props { selectedModel:ImageModelId; onUseExample:(draft:typeof IMAGE_PROMPT_EXAMPLES[number]['draft'])=>void; }
export const ImagePromptGallery:React.FC<Props>=({selectedModel,onUseExample})=>{
 const [category,setCategory]=useState('All'),[search,setSearch]=useState(''),[previewId,setPreviewId]=useState<string|null>(null);
 const filtered=useMemo(()=>IMAGE_PROMPT_EXAMPLES.filter((item)=>{const q=search.trim().toLowerCase();return(category==='All'||item.category===category)&&(!q||[item.title,item.category,item.description,item.draft.subject,item.draft.visualStyle].some((v)=>v.toLowerCase().includes(q)));}),[category,search]);
 return <section className="image-gallery">
  <div className="image-gallery-heading"><div><span className="launchpad-eyebrow"><ImageIcon size={13}/> IMAGE INSPIRATION</span><h1>Image Prompt Gallery</h1><p className="muted">Browse creative starting points, preview the direction, and make one your own.</p></div><span className="pill">{IMAGE_PROMPT_EXAMPLES.length} starting points</span></div>
  <div className="image-gallery-toolbar"><div className="chip-group">{IMAGE_EXAMPLE_CATEGORIES.map((item)=><button type="button" key={item} className={`chip ${category===item?'selected':''}`} onClick={()=>setCategory(item)}>{item}</button>)}</div><div className="image-gallery-search"><Search size={15}/><input className="studio-input" type="search" placeholder="Search ideas, styles, categories…" value={search} onChange={(e)=>setSearch(e.target.value)} aria-label="Search image prompt examples"/></div></div>
  <div className="image-gallery-grid">{filtered.map((item)=>{const isOpen=previewId===item.id,formatted=buildImagePrompt(item.draft,selectedModel);return <article className={`image-gallery-card image-art-${item.visual}`} key={item.id}>
   <div className="image-art-preview" aria-hidden="true"><div className="image-art-shape image-art-shape-one"/><div className="image-art-shape image-art-shape-two"/><span className="image-art-label">{item.category}</span><span className="image-art-mark">{String(IMAGE_PROMPT_EXAMPLES.indexOf(item)+1).padStart(2,'0')}</span></div>
   <div className="image-gallery-card-body"><div><span className="image-gallery-kicker">{item.category} · {item.draft.aspectRatio}</span><h2>{item.title}</h2><p>{item.description}</p></div><div className="image-gallery-tags"><span className="pill">{item.draft.visualStyle}</span><span className="pill">{item.draft.lighting.replace(/-/g,' ')}</span></div>
   {isOpen&&<div className="image-gallery-preview"><div className="flex-between"><strong>Prompt preview</strong><span className="faint">{IMAGE_MODEL_BY_ID[selectedModel].name}</span></div><p>{formatted.prompt}</p>{formatted.negativePrompt&&<small>Negative: {formatted.negativePrompt}</small>}</div>}
   <div className="image-gallery-actions"><button type="button" className="btn btn-sm" onClick={()=>setPreviewId(isOpen?null:item.id)}><Eye size={13}/>{isOpen?'Hide preview':'Preview prompt'}</button><button type="button" className="btn btn-amber btn-sm" onClick={()=>onUseExample(item.draft)}><Sparkles size={13}/>Use this idea<ArrowRight size={13}/></button></div></div></article>;})}</div>
  {filtered.length===0&&<div className="image-gallery-empty"><ImageIcon size={24}/><strong>No matching ideas</strong><p>Try another search or choose a different category.</p><button type="button" className="btn btn-sm" onClick={()=>{setSearch('');setCategory('All');}}>Clear filters</button></div>}
 </section>;
};
