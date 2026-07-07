// INFO AND LEGAL PAGES STATIC CONTENT FOR FREE FIRE BIO STUDIO

export const infoPagesContent = {
  about: {
    title: `<span class="text-rose-600 font-bold">About Us</span> • Free Fire Bio Studio`,
    body: `
      <div class="space-y-4 text-left">
        <p class="text-zinc-600 font-medium text-xs sm:text-sm">
          Welcome to the ultimate Free Fire signature customization playground! 
        </p>
        <p class="text-xs sm:text-sm text-zinc-500">
          This application is designed as an offline-first, modern creative workshop to help Garena Free Fire gamers build visually striking player signatures without wasting diamonds testing layout codes in-game.
        </p>
        <p class="text-xs sm:text-sm text-zinc-500">
          Using clean visual markup templates, high-contrast indicators, and state-of-the-art live parsing algorithms, you can craft, test, and instantly generate compliant BBCode combinations tailored precisely to Garena's official client parameters.
        </p>
        <div class="p-3 bg-zinc-50 border border-zinc-200 rounded-xl space-y-1">
          <h5 class="text-xs font-bold text-zinc-800">Core Mission</h5>
          <p class="text-[11px] text-zinc-500">Provide an accessible, completely free, and ultra-polished layout editor for esports teams, competitive players, and community designers.</p>
        </div>
      </div>
    `
  },
  faq: {
    title: `<span class="text-rose-600 font-bold">F.A.Q. Help Center</span> • Common Questions`,
    body: `
      <div class="space-y-4 text-xs text-left">
        <div class="border-b border-zinc-100 pb-3">
          <h4 class="font-bold text-zinc-800 text-sm">1. How do I put these codes inside Free Fire?</h4>
          <p class="text-zinc-500 mt-1 leading-relaxed">Design your signature in the workspace, copy it by clicking the Copy icon, launch Free Fire, navigate to your Profile, tap on Player Settings, find the Signature / Bio box, paste the code, and click Save!</p>
        </div>
        <div class="border-b border-zinc-100 pb-3">
          <h4 class="font-bold text-zinc-800 text-sm">2. Why doesn't color display inside the workspace input?</h4>
          <p class="text-zinc-500 mt-1 leading-relaxed">Browser input fields cannot parse custom in-game BBCodes natively. The colored rendering is emulated in real-time inside the in-game simulator box right below the text area.</p>
        </div>
        <div class="border-b border-zinc-100 pb-3">
          <h4 class="font-bold text-zinc-800 text-sm">3. Why is there a 50-character limit?</h4>
          <p class="text-zinc-500 mt-1 leading-relaxed">Garena Free Fire strictly sets a 50-character limit on signature bios. Any code characters (like <code class="font-mono bg-zinc-100 px-1 py-0.5 rounded font-bold">[b]</code> or color tags) count towards this 50-char cap. Going over this will break your signature inside the game.</p>
        </div>
        <div>
          <h4 class="font-bold text-zinc-800 text-sm">4. Are symbols like stars, swords, or crowns supported?</h4>
          <p class="text-zinc-500 mt-1 leading-relaxed">Absolutely! You can paste any beautiful unicode character directly into the editor, style it using tags, and preview how it responds live.</p>
        </div>
      </div>
    `
  },
  symbols: {
    title: `<span class="text-rose-600 font-bold">Special Game Symbols</span> • Tap to Insert`,
    body: `
      <div class="space-y-4 text-left">
        <p class="text-xs text-zinc-500 leading-relaxed">
          These unique unicode symbols are fully supported inside Garena Free Fire player signatures. Tap any symbol to copy and insert it directly into your workspace editor cursor position!
        </p>
        
        <div class="space-y-4">
          <div class="space-y-3">
            <h5 class="text-xs font-bold text-zinc-800 flex items-center gap-1.5 border-b border-zinc-100 pb-1">
              <i class="fa-solid fa-trophy text-rose-500 mr-1.5"></i> Pro Esports & Stars
            </h5>
            <div class="grid grid-cols-6 sm:grid-cols-8 gap-2" id="symbols-esports-grid">
              <!-- Rendered programmatically -->
            </div>
          </div>
          
          <div class="space-y-3 pt-1">
            <h5 class="text-xs font-bold text-zinc-800 flex items-center gap-1.5 border-b border-zinc-100 pb-1">
              <i class="fa-solid fa-shield-halved text-rose-500 mr-1.5"></i> Weapons & Hazards
            </h5>
            <div class="grid grid-cols-6 sm:grid-cols-8 gap-2" id="symbols-weapons-grid">
              <!-- Rendered programmatically -->
            </div>
          </div>

          <div class="space-y-3 pt-1">
            <h5 class="text-xs font-bold text-zinc-800 flex items-center gap-1.5 border-b border-zinc-100 pb-1">
              <i class="fa-solid fa-crown text-rose-500 mr-1.5"></i> Crowns, Badges & Brackets
            </h5>
            <div class="grid grid-cols-6 sm:grid-cols-8 gap-2" id="symbols-brackets-grid">
              <!-- Rendered programmatically -->
            </div>
          </div>
        </div>
      </div>
    `
  },
  disclaimer: {
    title: `<span class="text-rose-600 font-bold">Legal Disclaimer</span> • Not Affiliated with Garena`,
    body: `
      <div class="space-y-4 text-left">
        <p class="font-bold text-rose-600 text-sm flex items-center gap-1.5"><i class="fa-solid fa-triangle-exclamation text-rose-500 text-xs sm:text-sm"></i> OFFICIAL BRAND NOTICE</p>
        <p class="text-xs sm:text-sm text-zinc-500 leading-relaxed">
          Free Fire Bio Studio is a completely independent, third-party utility. 
        </p>
        <p class="text-xs sm:text-sm text-zinc-500 leading-relaxed">
          This tool is <strong>not affiliated, associated, authorized, endorsed, sponsored by, or in any way officially connected with Garena</strong>, Garena Free Fire, or any of their parent corporations, subsidiaries, or affiliates.
        </p>
        <p class="text-xs sm:text-sm text-zinc-500 leading-relaxed">
          All trademarks, registered graphics, game names, official logo designs, and player profile frameworks are the absolute intellectual property of Garena and their respective copyright holders.
        </p>
      </div>
    `
  },
  terms: {
    title: `<span class="text-rose-600 font-bold">Terms of Service</span> • Usage Framework`,
    body: `
      <div class="space-y-3 text-left">
        <p class="text-xs sm:text-sm text-zinc-500 leading-relaxed">By accessing or testing layouts inside Free Fire Bio Studio, you agree to the following terms:</p>
        <ul class="list-disc pl-5 space-y-2 text-xs sm:text-sm text-zinc-500 leading-relaxed">
          <li>The software is provided strictly free, "as is" without representations of warranty or compatibility.</li>
          <li>You agree not to use this tool to generate hateful, offensive, or abusive signature bios inside the live game client.</li>
          <li>You acknowledge that this tool only acts as a preview simulator, and cannot write parameters directly into your live Garena client.</li>
        </ul>
      </div>
    `
  },
  privacy: {
    title: `<span class="text-rose-600 font-bold">Privacy Policy</span> • 100% Offline Client Privacy`,
    body: `
      <div class="space-y-4 text-left">
        <p class="font-semibold text-zinc-800 text-xs sm:text-sm">Your custom creative work is completely safe.</p>
        <p class="text-xs sm:text-sm text-zinc-500 leading-relaxed">
          We strongly believe in an offline-first and tracker-free user experience:
        </p>
        <ul class="list-disc pl-5 space-y-2 text-xs sm:text-sm text-zinc-500 leading-relaxed">
          <li><strong>Zero Server Storage:</strong> Your custom bios, selected colors, and templates reside strictly inside your local web browser memory. No data is ever transmitted to a server database.</li>
          <li><strong>No Analytics Tracking:</strong> We run zero analytics suites, tracking cookies, or Facebook/Google advertising pixels.</li>
          <li><strong>No Account Signups:</strong> We do not ask for player emails, IDs, character passwords, or phone details. Just open, create, and copy!</li>
        </ul>
      </div>
    `
  }
};
