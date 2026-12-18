// Pages that are not on the design canvas: privacy policy and 404.
// They reuse the canvas header, footer, type and colors.

const hero = (tag, title, line) => `<section style="position: relative; min-height: 560px; display: flex; flex-direction: column; background: #0d1426; color: #fff; overflow: hidden">
<div aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(120% 90% at 100% 100%, rgba(11,70,236,.55) 0%, rgba(11,70,236,.42) 12%, rgba(11,62,214,.3) 24%, rgba(11,58,209,.2) 36%, rgba(11,58,209,.12) 48%, rgba(11,58,209,.07) 60%, rgba(11,58,209,.035) 72%, rgba(11,58,209,.015) 84%, rgba(13,20,38,0) 100%)"></div>
<div style="position: relative"><dc-import name="Header"></dc-import></div>
<div style="position: relative; flex: 1; display: flex; align-items: center; justify-content: center; text-align: center; padding: 40px clamp(20px, 4vw, 48px) 96px">
<div class="enter" style="display: flex; flex-direction: column; align-items: center; gap: 24px; max-width: 960px">
<p style="font-size: 15px; font-weight: 500; color: #c9d0df">${tag}</p>
<h1 style="font-family: Inter, sans-serif; font-weight: 600; letter-spacing: -0.035em; text-wrap: balance; font-size: clamp(52px, 7vw, 104px); line-height: 0.95">${title}</h1>
${line ? `<p style="font-size: 20px; line-height: 30px; color: #d3d9e6; max-width: 640px">${line}</p>` : ''}
</div></div></section>`;

const h2 = (t) => `<h2 style="font-family: Inter, sans-serif; font-weight: 600; letter-spacing: -0.03em; text-wrap: balance; font-size: 28px; line-height: 1.15; margin-top: 24px">${t}</h2>`;
const p = (t) => `<p style="font-size: 17px; line-height: 28px; color: #3d4559">${t}</p>`;
const ul = (items) => `<ul style="margin: 0; padding-left: 22px; display: flex; flex-direction: column; gap: 8px; font-size: 17px; line-height: 28px; color: #3d4559">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const a = (href, t) => `<a class="tlink" href="${href}">${t}</a>`;

export function privacyBody() {
  return `<div style="width: 100%; font-family: 'DM Sans', system-ui, sans-serif; color: #0b1020; background: #fff; -webkit-font-smoothing: antialiased">
${hero('Privacy', 'Privacy <span style="color: #004eff">policy.</span>', 'How we handle your information when you visit trevway.com or ask us for a quote.')}
<section style="background: #fff; padding: 112px 0 128px"><div style="max-width: 760px; margin: 0 auto; padding: 0 clamp(20px, 4vw, 48px); display: flex; flex-direction: column; gap: 16px">
${p('<strong style="color: #0b1020">Effective December 18, 2026.</strong> This policy covers trevway.com, run by Trevway Exterior Cleaning, a locally owned business in Savage, Minnesota. If you have a question about it, call or text ' + a('tel:+16128140351', '(612) 814-0351') + ' or email ' + a('mailto:info@trevway.com', 'info@trevway.com') + '.')}
${h2('What we collect')}
${p('When you fill out our quote form, we collect what you type in: your name, phone number, email, home address, the services you want, how you heard about us, whether you are interested in the Season Pass, and any notes you add.')}
${p('When you call, text or email us, we keep your number or address and what you send us, so we can reply and keep a record of your job.')}
${p('When you browse the site, our analytics and advertising tools collect standard technical details, such as your browser, device, rough location from your IP address, the pages you visit and how you got here. They use cookies and similar technology to do this.')}
${h2('How we use it')}
${ul(['To give you a quote, schedule and do the work, and follow up after.', 'To call, text or email you about your quote, your appointments and your Season Pass.', 'To understand which pages and ads bring people to us, so we can improve the site and our advertising.', 'To keep records we need for taxes, payments and our insurance.'])}
${h2('Who we share it with')}
${p('We do not sell your personal information. We share it only with the services that help us run the business, and only so they can do that work for us:')}
${ul(['<strong style="color: #0b1020">BlueWorks</strong>, the software that runs our quote form, customer records, scheduling and texting.', '<strong style="color: #0b1020">Google Analytics</strong>, which measures how people use the site.', '<strong style="color: #0b1020">Meta (Facebook and Instagram)</strong>, through the Meta Pixel, which measures our ads and helps us show them to people who might need us.', '<strong style="color: #0b1020">OpenFreeMap</strong>, which serves the map tiles on our Service Areas page. Your browser asks it for map images, which shares your IP address with it.'])}
${p('We may also share information if the law requires it, or to protect our customers, our crew or our business.')}
${h2('Text messages')}
${p('If you give us your mobile number, we may text you about your quote, appointments and service. Message and data rates may apply. Reply STOP at any time to stop texts, or HELP for help. We do not share your mobile number or text message consent with anyone else for their own marketing.')}
${h2('Your choices')}
${ul(['You can block or delete cookies in your browser settings. The site still works without them.', 'You can opt out of Google Analytics with ' + a('https://tools.google.com/dlpage/gaoptout', 'Google’s browser add-on') + '.', 'You can manage how Meta uses your activity for ads in ' + a('https://accountscenter.facebook.com/ad_preferences', 'your Meta ad preferences') + '.', 'You can ask us to see, correct or delete the information we have about you. Call, text or email us and we will take care of it.'])}
${h2('How long we keep it')}
${p('We keep customer and quote records for as long as we work with you and as long as we need them for taxes, payments and insurance. After that we delete them or strip out anything that identifies you.')}
${h2('Keeping it safe')}
${p('We use trusted providers and limit who on our team can see customer information. No system is perfectly secure, but we take reasonable care to protect what you share with us.')}
${h2('Children')}
${p('Our site and services are for adults. We do not knowingly collect information from children under 13.')}
${h2('Changes')}
${p('If we change this policy, we will post the new version here and update the date at the top.')}
</div></section>
<dc-import name="Footer"></dc-import>
</div>`;
}

export function notFoundBody() {
  return `<div style="width: 100%; font-family: 'DM Sans', system-ui, sans-serif; color: #0b1020; background: #fff; -webkit-font-smoothing: antialiased">
${hero('Page not found', 'That page is <span style="color: #004eff">not here.</span>', 'It may have moved. Head back home, or get your free quote.')}
<section style="background: #fff; padding: 96px 0"><div style="max-width: 1280px; margin: 0 auto; padding: 0 clamp(20px, 4vw, 48px); display: flex; gap: 12px; flex-wrap: wrap; justify-content: center">
<a class="btn btn-blue" href="/">Back to Home</a><a class="btn btn-ink" href="/quote/">Get a Free Quote</a>
</div></section>
<dc-import name="Footer"></dc-import>
</div>`;
}
