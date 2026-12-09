/* NC KYC PRO v1 — load AFTER the page's own styles */
#verifyScreen .slot{cursor:pointer;transition:border-color .2s,background .2s,box-shadow .2s}
#verifyScreen .slot:hover{border-color:rgba(125,243,200,.6)!important;background:rgba(125,243,200,.04)!important}
#verifyScreen .slot.drag{border-color:#7df3c8!important;background:rgba(125,243,200,.1)!important;box-shadow:0 0 0 4px rgba(125,243,200,.15)}
/* scan line: GPU-driven, sits between the corner brackets */
#verifyScreen .slot:not(.has):not(.round)::after{display:none!important}
.kp-scan{position:absolute;left:14px;right:14px;top:14px;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,#7df3c8,transparent);box-shadow:0 0 16px 2px rgba(125,243,200,.7);z-index:2;pointer-events:none;animation:kpScan 2.8s ease-in-out infinite}
@keyframes kpScan{0%,100%{transform:translateY(0);opacity:0}12%,88%{opacity:1}50%{transform:translateY(var(--kp-h,120px))}}
#verifyScreen .slot{--kp-h:clamp(80px,16vw,150px)}
#verifyScreen .slot.has .kp-scan,#verifyScreen .slot.round .kp-scan{display:none}
/* preview: show the WHOLE photo, never crop it */
#verifyScreen .slot-img{object-fit:contain!important;background:#05080f!important;border-radius:12px!important}
#verifyScreen .slot.round .slot-img{object-fit:cover!important}
#verifyScreen .slot.has{border-style:solid!important;border-color:#7df3c8!important;background:#05080f!important}
#verifyScreen .slot.has::after{display:none!important}
#verifyScreen .slot.has .upload-inner{opacity:0!important}
#verifyScreen .slot.kp-nopreview .upload-inner{opacity:1!important}
#verifyScreen .slot.kp-nopreview .upload-text::after{content:" ✓ selected";color:#7df3c8}
.kp-bar{position:absolute;left:8px;right:8px;top:8px;display:none;align-items:center;gap:6px;z-index:4}
#verifyScreen .slot.has .kp-bar{display:flex}
.kp-tag{margin-right:auto;font-size:11px;font-weight:700;letter-spacing:.04em;padding:4px 9px;border-radius:99px;background:rgba(6,16,31,.78);color:#7df3c8;border:1px solid rgba(125,243,200,.4);backdrop-filter:blur(6px)}
.kp-btn{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;padding:0;border:1px solid rgba(255,255,255,.18);background:rgba(6,16,31,.78);color:#fff;cursor:pointer;backdrop-filter:blur(6px);transition:.15s}
.kp-btn:hover{background:#fff;color:#06101f;transform:scale(1.08)}
.kp-btn[data-kp=del]:hover{background:#ef4444;color:#fff;border-color:#ef4444}
.kp-btn svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#verifyScreen .slot.round .kp-bar{top:auto;bottom:12px;justify-content:center}
#verifyScreen .slot.round .kp-tag{display:none}
.kp-busy::before{content:"";position:absolute;inset:0;z-index:5;background:rgba(5,8,15,.7)}
.kp-busy::after{content:"";position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px;border-radius:50%;border:3px solid rgba(125,243,200,.25);border-top-color:#7df3c8;z-index:6;animation:kpSpin .8s linear infinite;display:block!important}
@keyframes kpSpin{to{transform:rotate(360deg)}}
/* file info row stays visible under the photo */
#verifyScreen .slotw:has(.slot.has) .uploaded-file{display:flex!important;flex-wrap:wrap}
#verifyScreen .uploaded-file .file-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:60%}
.kp-q{flex-basis:100%;font-size:12px;margin-top:-2px}
.kp-q.ok{color:#7df3c8}.kp-q.warn{color:#fbbf24}.kp-q.mute{color:#94a3b8}
.kp-need{min-height:18px;margin:12px 0 -4px;text-align:center;font-size:12.5px;color:#fbbf24}
/* two-sides layout */
#verifyScreen .docslots[data-sides="2"]{display:grid!important;grid-template-columns:1fr 1fr!important;gap:12px!important}
#verifyScreen .docslots[data-sides="2"] #slotBack{display:flex!important}
@media(max-width:540px){#verifyScreen .docslots[data-sides="2"]{grid-template-columns:1fr!important}}
/* lightbox */
.kp-lb{position:fixed;inset:0;z-index:200000;background:rgba(3,6,12,.92);display:grid;place-items:center;padding:24px;cursor:zoom-out;animation:kpIn .2s}
.kp-lb img{max-width:100%;max-height:100%;border-radius:12px;box-shadow:0 30px 80px rgba(0,0,0,.6)}
.kp-lb button{position:absolute;top:18px;right:22px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:26px;cursor:pointer}
@keyframes kpIn{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.kp-scan,.kp-busy::after{animation:none}}
/* round selfie frame (beats the generic .slot width/ratio rules) */
#verifyScreen .slot.round{width:210px!important;max-width:100%!important;aspect-ratio:1!important;border-radius:50%!important;margin:0 auto!important}
#verifyScreen .slot.round .slot-img{border-radius:50%!important;object-fit:cover!important}
#verifyScreen .slotw:has(.slot.round){align-items:center}
#verifyScreen .slotw:has(.slot.round) .uploaded-file{max-width:420px}
/* file info row */
#verifyScreen .uploaded-file .file-name{flex:1 1 0!important;min-width:60px;max-width:none!important}
#verifyScreen .uploaded-file .file-size{flex:none;white-space:nowrap}

/* celebration after approval */
.kp-cele{position:fixed;inset:0;z-index:300000;display:grid;place-items:center;padding:24px;background:radial-gradient(900px 500px at 50% 30%,rgba(125,243,200,.18),rgba(5,8,15,.94));backdrop-filter:blur(8px);overflow:hidden;animation:kpIn .35s}
.kp-cele.out{opacity:0;transition:opacity .35s}
.kp-cele-box{position:relative;z-index:2;text-align:center;max-width:420px;padding:36px 30px;border-radius:26px;background:linear-gradient(160deg,rgba(24,32,48,.96),rgba(10,15,25,.96));border:1px solid rgba(125,243,200,.35);box-shadow:0 30px 90px rgba(0,0,0,.6),0 0 60px rgba(125,243,200,.12);color:#e8f1ff;animation:kpPop .5s cubic-bezier(.2,1.3,.3,1)}
.kp-cele-box h2{margin:18px 0 8px;font-size:26px;letter-spacing:-.02em}
.kp-cele-box p{margin:0 0 24px;color:#9fb3c8;line-height:1.55;font-size:14.5px}
.kp-cele-box p b{color:#7df3c8}
.kp-cele-box .btn{width:100%;justify-content:center;height:48px;font-size:15px}
.kp-ring{width:84px;height:84px;margin:0 auto}
.kp-ring svg{width:100%;height:100%;fill:none;stroke-linecap:round;stroke-linejoin:round}
.kp-ring circle{stroke:#7df3c8;stroke-width:2.5;stroke-dasharray:151;stroke-dashoffset:151;animation:kpDraw .7s .15s ease forwards;filter:drop-shadow(0 0 8px rgba(125,243,200,.6))}
.kp-ring path{stroke:#7df3c8;stroke-width:3.2;stroke-dasharray:40;stroke-dashoffset:40;animation:kpDraw .4s .7s ease forwards}
@keyframes kpDraw{to{stroke-dashoffset:0}}
@keyframes kpPop{from{transform:scale(.88) translateY(16px);opacity:0}to{transform:none;opacity:1}}
.kp-cele>i{position:absolute;top:-14px;width:9px;height:14px;border-radius:2px;opacity:.9;animation:kpFall linear infinite}
@keyframes kpFall{to{transform:translateY(110vh) rotate(540deg)}}
@media(prefers-reduced-motion:reduce){.kp-cele>i{display:none}}

/* ===== Verified celebration v2: premium look, always visible even if animations are paused ===== */
.kp-cele{background:radial-gradient(700px 480px at 50% 22%,rgba(98,232,194,.22),transparent 70%),radial-gradient(600px 420px at 85% 90%,rgba(139,123,255,.18),transparent 70%),rgba(5,8,15,.9)!important;backdrop-filter:blur(14px) saturate(1.2)!important}
.kp-cele-box{width:100%;max-width:400px!important;padding:34px 26px 26px!important;border-radius:30px!important;border:0!important;background:linear-gradient(165deg,#161f30,#0b111c 70%)!important;box-shadow:0 40px 110px rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.07),0 0 90px rgba(98,232,194,.14)!important;animation:kpPop .6s cubic-bezier(.2,1.2,.3,1) both!important;overflow:hidden}
.kp-cele-box::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;background:linear-gradient(150deg,rgba(125,243,200,.8),rgba(139,123,255,.35) 45%,rgba(77,225,255,.5));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}
.kp-cele-box::after{content:"";position:absolute;left:50%;top:-90px;width:300px;height:220px;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(98,232,194,.3),transparent);pointer-events:none}
.kp-cele-box>*{position:relative;z-index:1}
.kp-ring{width:96px!important;height:96px!important;position:relative;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(125,243,200,.22),rgba(125,243,200,.04) 70%)}
.kp-ring::before,.kp-ring::after{content:"";position:absolute;inset:0;border-radius:50%;border:1.5px solid rgba(125,243,200,.45);animation:kpPulse 2.4s ease-out infinite both}
.kp-ring::after{animation-delay:1.2s}
@keyframes kpPulse{from{transform:scale(1);opacity:.7}to{transform:scale(1.7);opacity:0}}
.kp-ring svg{position:relative;z-index:1;padding:10px}
.kp-ring circle{stroke-dashoffset:0!important;animation:kpDraw2 .8s .15s ease both!important}
.kp-ring path{stroke-dashoffset:0!important;animation:kpDraw3 .45s .7s ease both!important}
@keyframes kpDraw2{from{stroke-dashoffset:151}to{stroke-dashoffset:0}}
@keyframes kpDraw3{from{stroke-dashoffset:40}to{stroke-dashoffset:0}}
.kp-cele-box .kf-badge{margin-top:16px!important}
.kp-cele-box h2{font-family:Sora,Inter,sans-serif;font-size:27px!important;font-weight:800;margin:12px 0 8px!important;background:linear-gradient(180deg,#fff,#bfeadb);-webkit-background-clip:text;background-clip:text;color:transparent}
.kp-cele-box p{margin:0 0 18px!important;font-size:14.5px!important}
.kp-cele-box .kf-list{margin:0 0 22px!important;gap:7px!important}
.kp-cele-box .kf-list li{opacity:1!important;transform:none!important;animation:kpRise .5s both!important;padding:10px 14px!important;border-radius:14px!important;background:linear-gradient(90deg,rgba(98,232,194,.12),rgba(98,232,194,.03))!important;border:1px solid rgba(98,232,194,.18)!important}
@keyframes kpRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.kp-cele-box .btn.b1{height:52px!important;border-radius:16px!important;font-weight:800;font-size:15.5px!important;border:0!important;background:linear-gradient(135deg,#8af8da,#4fe0b4 55%,#2fc79c)!important;color:#05241b!important;box-shadow:0 14px 34px rgba(79,224,180,.35),inset 0 1px rgba(255,255,255,.6)!important;position:relative;overflow:hidden}
.kp-cele-box .btn.b1::after{content:"";position:absolute;top:0;bottom:0;width:60px;left:-80px;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);animation:kpShine 3s 1.2s ease-in-out infinite}
@keyframes kpShine{to{left:120%}}
@media(max-width:420px){.kp-cele-box{padding:28px 20px 22px!important}.kp-cele-box h2{font-size:24px!important}}
@media(prefers-reduced-motion:reduce){.kp-ring::before,.kp-ring::after,.kp-cele-box .btn.b1::after{animation:none}}
