export default function AIBeautyAssistant() {
  return (
    <div className="flex flex-col lg:flex-row gap-gutter h-[calc(100vh-100px)] pt-8 max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop w-full pb-section-padding">
      {/* Left Panel: Profile Context */}
      <aside className="w-full lg:w-1/4 flex-shrink-0 flex flex-col gap-stack-md h-full overflow-y-auto hidden lg:flex">
        <div className="bg-surface-container-lowest/80 backdrop-blur rounded-xl p-6 shadow-[0_4px_20px_rgba(91,58,94,0.05)] border border-surface-variant">
          <h2 className="font-headline-md text-headline-md text-primary mb-6">Your Profile</h2>
          <div className="flex flex-col gap-stack-md">
            <div className="bg-surface-container-low p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2 text-on-surface-variant">
                <span className="material-symbols-outlined text-[20px]">face</span>
                <span className="font-label-md text-label-md uppercase tracking-wider">Skin Profile</span>
              </div>
              <p className="font-body-md text-on-surface mb-2">Combination, prone to seasonal dryness.</p>
              <div className="flex flex-wrap gap-2">
                <span className="bg-surface-variant text-primary px-3 py-1 rounded-full font-body-sm text-body-sm">Sensitive</span>
                <span className="bg-surface-variant text-primary px-3 py-1 rounded-full font-body-sm text-body-sm">Anti-aging focus</span>
              </div>
            </div>
            <div className="bg-surface-container-low p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2 text-on-surface-variant">
                <span className="material-symbols-outlined text-[20px]">content_cut</span>
                <span className="font-label-md text-label-md uppercase tracking-wider">Hair Profile</span>
              </div>
              <p className="font-body-md text-on-surface mb-2">Fine, color-treated (balayage).</p>
              <div className="flex flex-wrap gap-2">
                <span className="bg-surface-variant text-primary px-3 py-1 rounded-full font-body-sm text-body-sm">Volume needed</span>
                <span className="bg-surface-variant text-primary px-3 py-1 rounded-full font-body-sm text-body-sm">Color protect</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Center Panel: Chat Interface */}
      <section className="flex-grow flex flex-col bg-surface-container-lowest/80 backdrop-blur rounded-xl shadow-[0_4px_20px_rgba(91,58,94,0.05)] overflow-hidden h-full border border-surface-variant">
        <div className="px-6 py-4 border-b border-outline-variant/30 flex items-center justify-between bg-surface-container-lowest/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-container to-inverse-primary flex items-center justify-center text-on-primary-container shadow-sm">
              <span className="material-symbols-outlined">auto_awesome</span>
            </div>
            <div>
              <h1 className="font-headline-md text-headline-md text-on-surface leading-tight">Veloura AI</h1>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Beauty Assistant</p>
            </div>
          </div>
          <button className="text-on-surface-variant hover:text-primary transition-colors">
            <span className="material-symbols-outlined">more_vert</span>
          </button>
        </div>

        <div className="flex-grow p-6 overflow-y-auto flex flex-col gap-stack-md bg-surface-container-lowest/20">
          {/* AI Message */}
          <div className="flex gap-4 max-w-[85%]">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-container to-inverse-primary flex-shrink-0 flex items-center justify-center text-on-primary-container mt-1">
              <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
            </div>
            <div className="bg-surface-container rounded-2xl rounded-tl-none p-4 shadow-sm text-on-surface font-body-md text-body-md">
              <p>Hi there! Based on your profile, I see you're dealing with combination skin that gets dry in the winter. How is your current routine feeling?</p>
            </div>
          </div>
          {/* User Message */}
          <div className="flex gap-4 max-w-[85%] self-end flex-row-reverse">
            <div className="w-8 h-8 rounded-full bg-surface-variant flex-shrink-0 flex items-center justify-center text-on-surface mt-1">
              <span className="material-symbols-outlined text-[16px]">person</span>
            </div>
            <div className="bg-primary-container text-on-primary-container rounded-2xl rounded-tr-none p-4 shadow-sm font-body-md text-body-md">
              <p>It's okay, but I'm waking up feeling tight around my cheeks. I'm currently using a gel cleanser and a light lotion.</p>
            </div>
          </div>
          {/* AI Message */}
          <div className="flex gap-4 max-w-[85%]">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-container to-inverse-primary flex-shrink-0 flex items-center justify-center text-on-primary-container mt-1">
              <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
            </div>
            <div className="bg-surface-container rounded-2xl rounded-tl-none p-4 shadow-sm text-on-surface font-body-md text-body-md space-y-2">
              <p>That tightness is a clear sign your skin needs more moisture retention overnight. Gel cleansers can sometimes strip natural oils.</p>
              <p>I recommend switching to a hydrating cream cleanser in the evening, and layering a richer night cream over your lotion. I've highlighted a few options in your recommendations panel.</p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-surface-container-lowest/80 border-t border-outline-variant/30">
          <div className="relative flex items-center">
            <input className="veloura-input w-full py-3 pl-4 pr-12 text-body-md" placeholder="Ask about skincare, haircare, or services..." type="text" />
            <button className="absolute right-2 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white hover:scale-[0.98] transition-transform">
              <span className="material-symbols-outlined text-[18px]">send</span>
            </button>
          </div>
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            <button className="flex-shrink-0 bg-surface-variant text-on-surface-variant px-3 py-1.5 rounded-full font-body-sm text-body-sm hover:bg-surface-tint hover:text-white transition-colors">Recommend a night cream</button>
            <button className="flex-shrink-0 bg-surface-variant text-on-surface-variant px-3 py-1.5 rounded-full font-body-sm text-body-sm hover:bg-surface-tint hover:text-white transition-colors">How to add volume?</button>
            <button className="flex-shrink-0 bg-surface-variant text-on-surface-variant px-3 py-1.5 rounded-full font-body-sm text-body-sm hover:bg-surface-tint hover:text-white transition-colors">Book a facial</button>
          </div>
        </div>
      </section>

      {/* Right Panel: Recommendations Context */}
      <aside className="w-full lg:w-1/4 flex-shrink-0 flex flex-col gap-stack-md h-full overflow-y-auto hidden lg:flex">
        <div className="bg-surface-container-lowest/80 backdrop-blur rounded-xl p-6 shadow-[0_4px_20px_rgba(91,58,94,0.05)] border border-surface-variant">
          <div className="flex items-center gap-2 mb-6">
            <span className="material-symbols-outlined text-primary">shopping_bag</span>
            <h2 className="font-headline-md text-headline-md text-primary">Recommendations</h2>
          </div>
          <div className="flex flex-col gap-stack-md">
            <div className="bg-surface-container-lowest rounded-xl p-3 shadow-[0_4px_20px_rgba(91,58,94,0.05)] hover:shadow-[0_10px_40px_rgba(91,58,94,0.1)] transition-shadow cursor-pointer border border-transparent hover:border-primary/20 group">
              <div className="aspect-square rounded-lg overflow-hidden mb-3 bg-surface-variant relative">
                <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCORjzWQYbgCEC2YpYZvysZhQTKyvh_pSTYYcTH7TPBa46zvMkIoXtFb3dzBzN_9vYtG84SsDy9M5Uj43ujkxIEmE7qOWK7sZKuSQ1P-9ZVMBbSTm8zmWMPhUN1DXxP2bZ6PaT1JlL1qCnkbTYnd2P04Ilc5XqqBd-uNEqlFqcI4V4TBuE5B0XqPuPRu6HoFnIsXs8cafhYClEnsMgafv7b4gEXJP16bedRaGzxWefesr0ySyuRhSKGLliBf3b-RPU7IMwKZGU_FDvB" alt="Cleanser" />
              </div>
              <h3 className="font-label-md text-label-md text-on-surface mb-1">Silk Hydration Cleanser</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-2 line-clamp-2">Gentle cream formula to protect moisture barrier.</p>
              <div className="flex justify-between items-center">
                <span className="font-label-md text-label-md text-primary">₹42</span>
                <button className="w-8 h-8 rounded-full bg-surface-variant text-primary flex items-center justify-center hover:bg-primary-container hover:text-on-primary-container transition-colors">
                  <span className="material-symbols-outlined text-[18px]">add</span>
                </button>
              </div>
            </div>
            <div className="bg-surface-container-lowest rounded-xl p-3 shadow-[0_4px_20px_rgba(91,58,94,0.05)] hover:shadow-[0_10px_40px_rgba(91,58,94,0.1)] transition-shadow cursor-pointer border border-transparent hover:border-primary/20 group">
              <div className="aspect-square rounded-lg overflow-hidden mb-3 bg-surface-variant relative">
                <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBrfa_JdxauHzdn4garlFGopkWwNAYar7l4BrBELNsIBlIiP2Nrc9TmQJGbq-NqMC9PEkRyu9aMk1isC4H_abQRPDHf-s31pDz5_0vgQ3cOVoq-1vjw3S1jxfUfU0IU050zM0g9FQaIcM0KGXwZUjKIHk1T-BKz-xakk2MpyQAsJ9zYrBUda8qN3SmXx8O4DGEt3p-y4B2j0-h89J6t96FdwP7UsTp6JxIwcUy2FpzZ30ggNc8Lo4bsXYK1OlU0IIjE81qMJMkyskDf" alt="Night Balm" />
              </div>
              <h3 className="font-label-md text-label-md text-on-surface mb-1">Restorative Night Balm</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-2 line-clamp-2">Rich ceramide cream for overnight repair.</p>
              <div className="flex justify-between items-center">
                <span className="font-label-md text-label-md text-primary">₹68</span>
                <button className="w-8 h-8 rounded-full bg-surface-variant text-primary flex items-center justify-center hover:bg-primary-container hover:text-on-primary-container transition-colors">
                  <span className="material-symbols-outlined text-[18px]">add</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
