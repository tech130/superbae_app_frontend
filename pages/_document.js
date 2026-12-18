// Copied from superbaeshop-new/pages/_document.js (same Google Tag Manager container and chat widget the
// app page loaded on the HOME site). The styled-components SSR hook is dropped: the APP uses CSS modules only.
import React from "react";
import Document, { Html, Head, Main, NextScript } from "next/document";

export default class MyDocument extends Document {
    render() {
        return (
            <Html>
                <Head>
                    {/*
                      Tells browsers this site is light-mode only. Without
                      this, Chrome's automatic dark-mode content inversion
                      (triggered by OS/browser dark theme) force-darkens the
                      whole page — including the logo and nav text, which
                      have hardcoded light-mode colors — making the navbar
                      unreadable on pages with a transparent/white header.
                    */}
                    <meta name="color-scheme" content="light" />
                    <link rel="preconnect" href="https://fonts.googleapis.com" />
                    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Great+Vibes&display=swap" rel="stylesheet" />
                    {/*
                      Google Tag Manager and the
                      SagePilot chat widget.
                      The dataLayer and gtag queue are created immediately so every
                      call (page views, add-to-cart, purchase…) is recorded from the start;
                      only the vendor scripts that process the queue are
                      downloaded after the page has rendered and gone idle, so they no
                      longer compete with the site's own JavaScript during start-up.
                    */}
                    <script
                        dangerouslySetInnerHTML={{
                            __html: `window.dataLayer=window.dataLayer||[];
window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
function gtag(){dataLayer.push(arguments);}
gtag('js',new Date());
(function(){var done=false;
function add(src){var s=document.createElement('script');s.async=true;s.src=src;document.head.appendChild(s);return s;}
function load(){if(done)return;done=true;
add('https://www.googletagmanager.com/gtm.js?id=GTM-MQ7ZHCS8');
// New container, kept for reference (not loaded): add('https://www.googletagmanager.com/gtm.js?id=GTM-K5HLCGWX');
var chat=add('https://app.sagepilot.ai/chat-widget.js');chat.id='widget';
chat.onload=function(){window.ChatWidget.init({host:'https://app.sagepilot.ai',key:'45e07bc9-a942-4d84-a7e2-ce240c297086:721cf919-ed75-43d2-b4bc-df11e250cf30',bottomPadding:20,closedButtonSize:56,launcherIconMode:'full',launcherIconUrl:location.origin+'/images/chat-launcher.svg'});};}
function idle(){(window.requestIdleCallback||function(cb){setTimeout(cb,1)})(load,{timeout:2000});}
function schedule(){setTimeout(idle,2500);}
if(document.readyState==='complete'){idle();}else{window.addEventListener('load',idle,{once:true});
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',schedule,{once:true});}else{schedule();}}
})();`,
                        }}
                    />
                </Head>
                <body>
                    {/* Google Tag Manager (noscript) */}
                    {/* New container, kept for reference (not loaded): https://www.googletagmanager.com/ns.html?id=GTM-K5HLCGWX */}
                    <noscript>
                        <iframe
                            src="https://www.googletagmanager.com/ns.html?id=GTM-MQ7ZHCS8"
                            height="0"
                            width="0"
                            style={{ display: "none", visibility: "hidden" }}
                        />
                    </noscript>
                    {/* End Google Tag Manager (noscript) */}
                    <Main />
                    <NextScript />
                </body>
            </Html>
        );
    }
}
