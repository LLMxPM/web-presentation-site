import{O as e}from"./vendor-E5IFiDKa.js";import{i as t}from"./config-DFPVyrTU.js";import{D as n,O as r,n as i,o as a,s as o,t as s}from"./export-pages-BQqScVzF.js";var c=`runtime-browser-print-frame`,l=100,u=class u{static instance;router=null;activeIframe=null;taskRunner=new n({taskIdPrefix:`browser-print`,busyErrorMessage:`已有打印任务正在进行中`,retainLockOnCancel:!0});static getInstance(){return u.instance||=new u,u.instance}setRouter(e){this.router=e}async printCurrentPage(e){let t=this.taskRunner.beginTask(`current`,``),n,a;try{let o=Date.now(),s=this.taskRunner.getSignal(t.id)??void 0,c=this.router?.currentRoute.value,l=null,u=c?.fullPath||c?.path;if(u){let e=i();n=e;let t=await e.preparePage(u,{signal:s});l=t.element,a=t.cleanup}else await this.waitForPageReady(),l=this.getCurrentPageElement();if(!l)throw Error(`未找到可打印的页面内容`);if(this.taskRunner.isTaskCancelled(t.id))throw Error(`用户取消打印`);let d=this.createPrintIframe();if(this.preparePrintDocument(d),this.appendPrintPage(d,l),await this.flushPrintDocument(d),this.taskRunner.isTaskCancelled(t.id))throw Error(`用户取消打印`);return this.invokePrint(d),this.taskRunner.updateStatus(r.COMPLETED,void 0,t.id),{success:!0,taskId:t.id,method:`browser-print`,filename:e?.filename,pageCount:1,duration:Date.now()-o,message:`已打开浏览器打印对话框，请选择“保存为 PDF”。`}}catch(e){throw this.taskRunner.isTaskCancelled(t.id)||this.taskRunner.updateStatus(r.FAILED,e instanceof Error?e.message:`打印失败`,t.id),this.cleanupPrintIframe(),e}finally{a?.(),n?.dispose(),this.taskRunner.finish()}}async printAllPages(e,t){if(this.taskRunner.isRunning())throw Error(`已有打印任务正在进行中`);if(!this.router)throw Error(`未设置路由实例，无法打印所有页面`);let n=this.taskRunner.beginTask(`all`,``,t),a;try{let t=Date.now(),o=await this.getAllPages();if(o.length===0)throw Error(`未找到可打印的页面`);n.totalPages=o.length;let s=i();a=s;let c=this.taskRunner.getSignal(n.id)??void 0,l=this.createPrintIframe();this.preparePrintDocument(l);let u=0;for(let e=0;e<o.length;e+=1){if(this.taskRunner.isTaskCancelled(n.id))throw Error(`用户取消打印`);let t=o[e];this.taskRunner.reportProgress(e,o.length,t.title,t.route,n.id);let r=await s.preparePage(t.route,{signal:c,pageLabel:`第 ${e+1} 页「${t.title}」`});try{if(this.taskRunner.isTaskCancelled(n.id))throw Error(`用户取消打印`);this.appendPrintPage(l,r.element),u+=1,n.completedPages=u}finally{r.cleanup()}}if(u===0)throw Error(`没有成功收集任何可打印页面`);if(await this.flushPrintDocument(l),this.taskRunner.isTaskCancelled(n.id))throw Error(`用户取消打印`);return this.invokePrint(l),this.taskRunner.updateStatus(r.COMPLETED,void 0,n.id),{success:!0,taskId:n.id,method:`browser-print`,filename:e?.filename,pageCount:u,duration:Date.now()-t,message:`已打开浏览器打印对话框，请选择“保存为 PDF”。`}}catch(e){throw this.taskRunner.isTaskCancelled(n.id)||this.taskRunner.updateStatus(r.FAILED,e instanceof Error?e.message:`打印失败`,n.id),this.cleanupPrintIframe(),e}finally{a?.dispose(),this.taskRunner.finish()}}cancelPrint(){this.taskRunner.cancel()&&this.cleanupPrintIframe()}getCurrentTask(){return this.taskRunner.getCurrentTask()}isCurrentlyPrinting(){return this.taskRunner.isRunning()}async getAllPages(){return s(this.router)}async waitForPageReady(t){let n=Date.now();for(;;){await e(),await this.waitForAnimationFrame();let r=!!document.querySelector(`.runtime-page-print-source`);if(!t||this.getCurrentPageElement(t)||!r)break;if(Date.now()-n>8e3){console.warn(`等待页面 ${t} 渲染超时，将尝试使用当前页面内容`);break}await new Promise(e=>window.setTimeout(e,50))}if(await this.waitForImages(document),document.fonts?.ready)try{await document.fonts.ready}catch(e){console.warn(`等待字体加载失败:`,e)}await new Promise(e=>setTimeout(e,l))}async waitForAnimationFrame(){await new Promise(e=>{if(typeof window.requestAnimationFrame==`function`){window.requestAnimationFrame(()=>e(void 0));return}window.setTimeout(e,16)})}async waitForImages(e){let t=Array.from(e.querySelectorAll(`img`));await Promise.all(t.map(e=>e.complete&&e.naturalWidth>0?Promise.resolve():new Promise(t=>{let n=window.setTimeout(t,5e3),r=()=>{window.clearTimeout(n),t()};e.addEventListener(`load`,r,{once:!0}),e.addEventListener(`error`,r,{once:!0})})))}getCurrentPageElement(e){if(e)return Array.from(document.querySelectorAll(`.runtime-page-print-source`)).find(t=>t.dataset.runtimeRoutePath===e&&this.isVisiblePageElement(t))||null;let t=this.router?.currentRoute.value.path;if(t){let e=Array.from(document.querySelectorAll(`.runtime-page-print-source`)).find(e=>e.dataset.runtimeRoutePath===t&&this.isVisiblePageElement(e));if(e)return e}let n=document.querySelector(`.page-content-wrapper .fixed-ratio-container, main .fixed-ratio-container, .fixed-ratio-container`);return n?n.firstElementChild??n:null}isVisiblePageElement(e){let t=window.getComputedStyle(e);return t.display!==`none`&&t.visibility!==`hidden`&&Number(t.opacity)!==0}createPrintIframe(){this.cleanupPrintIframe();let e=document.createElement(`iframe`);return e.id=c,e.setAttribute(`aria-hidden`,`true`),e.style.position=`fixed`,e.style.right=`0`,e.style.bottom=`0`,e.style.width=`0`,e.style.height=`0`,e.style.border=`0`,e.style.opacity=`0`,e.style.pointerEvents=`none`,document.body.appendChild(e),this.activeIframe=e,e}preparePrintDocument(e){let t=this.getIframeDocument(e);t.open(),t.write(`<!doctype html><html><head><meta charset="utf-8"><title>Print</title></head><body><div id="print-root"></div></body></html>`),t.close();let n=t.createElement(`base`);n.href=document.baseURI,t.head.appendChild(n),this.copyDocumentStyles(t);let r=t.createElement(`style`);r.setAttribute(`data-runtime-print-style`,`true`),r.textContent=this.createPrintCss(),t.head.appendChild(r);let i=t.createElement(`style`);i.setAttribute(`data-runtime-print-variables`,`true`),i.textContent=this.createRuntimeVariableCss(),t.head.appendChild(i)}copyDocumentStyles(e){document.querySelectorAll(`link[rel="stylesheet"], style`).forEach(t=>{e.head.appendChild(t.cloneNode(!0))})}createPrintCss(){let e=t.value.width||1920,n=t.value.height||1080,r=e/n,i=11.69,a=i/r,o=r>=1?i:i*r,s=r>=1?a:i,c=o*96/e;return`
      @page {
        size: ${o.toFixed(4)}in ${s.toFixed(4)}in;
        margin: 0;
      }

      html,
      body {
        width: ${o.toFixed(4)}in;
        min-height: ${s.toFixed(4)}in;
        margin: 0;
        padding: 0;
        background: #fff;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      *,
      *::before,
      *::after {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        box-sizing: border-box;
      }

      #print-root {
        margin: 0;
        padding: 0;
      }

      .print-page {
        position: relative;
        width: ${o.toFixed(4)}in;
        height: ${s.toFixed(4)}in;
        margin: 0;
        padding: 0;
        overflow: hidden;
        background: #fff;
        break-after: page;
        page-break-after: always;
      }

      .print-page:last-child {
        break-after: auto;
        page-break-after: auto;
      }

      .print-page__content {
        position: absolute;
        inset: 0;
        width: ${e}px;
        height: ${n}px;
        overflow: hidden;
        zoom: ${c};
        transform: none !important;
        transform-origin: top left;
        box-shadow: none !important;
        border-radius: 0 !important;
      }

      .print-page__content > * {
        width: ${e}px !important;
        height: ${n}px !important;
        min-width: ${e}px !important;
        min-height: ${n}px !important;
        max-width: none !important;
        max-height: none !important;
        overflow: hidden !important;
      }

      /* 首版 PDF/print 省略音频，不输出原生控件或兜底文案。 */
      [data-runtime-kit-media-kind="audio"],
      audio,
      .audio-viewer {
        display: none !important;
      }

      .runtime-page-print-source,
      .runtime-page-print-source > * {
        width: ${e}px !important;
        height: ${n}px !important;
        min-width: ${e}px !important;
        min-height: ${n}px !important;
        max-width: none !important;
        max-height: none !important;
        overflow: hidden !important;
      }

      .fixed-ratio-container,
      .page-content-wrapper,
      .main-content {
        transform: none !important;
        box-shadow: none !important;
        border-radius: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
      }
    `}createRuntimeVariableCss(){let e=this.collectRuntimeCssVariables();return e.length===0?``:`
      :root,
      body,
      #print-root,
      .print-page,
      .print-page__content {
        ${e.map(([e,t])=>`${e}: ${t};`).join(`
`)}
      }
    `}collectRuntimeCssVariables(){let e=new Map;return[document.documentElement,document.body,document.querySelector(`.responsive-layout`),document.querySelector(`.runtime-page-print-source`)].filter(e=>!!e).forEach(t=>{let n=window.getComputedStyle(t);for(let t=0;t<n.length;t+=1){let r=n[t];if(!this.isRuntimeCssVariable(r))continue;let i=n.getPropertyValue(r).trim();i&&e.set(r,i)}}),Array.from(e.entries())}isRuntimeCssVariable(e){return e.startsWith(`--theme-`)||e.startsWith(`--tw-color-`)||e.startsWith(`--tw-font-`)||e.startsWith(`--bottom-preview-`)}appendPrintPage(e,n){let r=this.getIframeDocument(e),i=r.getElementById(`print-root`);if(!i)throw Error(`打印文档初始化失败`);let s=o(n);try{let e=r.createElement(`section`);e.className=`print-page`;let a=r.createElement(`div`);a.className=`print-page__content`;let o=n.cloneNode(!0);this.copyCanvasContents(n,o),o.style.transform=`none`,o.style.transformOrigin=`top left`,o.style.width=`${t.value.width||1920}px`,o.style.height=`${t.value.height||1080}px`,o.style.minWidth=`${t.value.width||1920}px`,o.style.minHeight=`${t.value.height||1080}px`,o.style.overflow=`hidden`,a.appendChild(o),e.appendChild(a),i.appendChild(e)}finally{a(s)}}copyCanvasContents(e,t){let n=this.collectCanvasElements(e),r=this.collectCanvasElements(t);n.forEach((e,t)=>{let n=r[t];n&&this.copyCanvasBitmap(e,n)})}collectCanvasElements(e){let t=Array.from(e.querySelectorAll(`canvas`));return e.tagName.toLowerCase()===`canvas`?[e,...t]:t}copyCanvasBitmap(e,t){if(e.width<=0||e.height<=0)return;t.width=e.width,t.height=e.height;let n=e.ownerDocument.defaultView?.getComputedStyle(e);!t.style.width&&n?.width&&n.width!==`auto`&&(t.style.width=n.width),!t.style.height&&n?.height&&n.height!==`auto`&&(t.style.height=n.height);try{let n=t.getContext(`2d`);n?.clearRect(0,0,t.width,t.height),n?.drawImage(e,0,0)}catch(e){console.warn(`复制打印 canvas 位图失败，相关图表可能无法出现在浏览器打印结果中:`,e)}}async flushPrintDocument(e){let t=this.getIframeDocument(e);if(await this.waitForImages(t),t.fonts?.ready)try{await t.fonts.ready}catch(e){console.warn(`等待打印文档字体加载失败:`,e)}await new Promise(e=>setTimeout(e,l))}invokePrint(e){let t=e.contentWindow;if(!t)throw Error(`无法访问打印窗口`);let n=()=>this.cleanupPrintIframe();t.addEventListener(`afterprint`,n,{once:!0}),t.focus(),t.print(),window.setTimeout(n,6e4)}getIframeDocument(e){let t=e.contentDocument||e.contentWindow?.document;if(!t)throw Error(`无法创建打印文档`);return t}cleanupPrintIframe(){let e=this.activeIframe||document.getElementById(c);e?.parentNode&&e.parentNode.removeChild(e),this.activeIframe=null}}.getInstance();export{u as browserPrintService};