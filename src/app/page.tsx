"use client";

import { useEffect, useRef, useState } from "react";
import { useScroll, useTransform, useMotionValueEvent, motion } from "framer-motion";

const FRAME_COUNT = 181;
const SCROLL_HEIGHT = 5000; // 500vh equivalent in pixels roughly, or we can use relative units in CSS

export default function MustangShowcase() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);

  // Scroll hooks - using window scroll default prevents hydration mismatch with refs
  const { scrollYProgress } = useScroll();

  // Load images
  useEffect(() => {
    let loadedCount = 0;
    const imgArray: HTMLImageElement[] = [];
    const promises: Promise<void>[] = [];

    // Pre-allocate array to preserve order
    for (let i = 0; i < FRAME_COUNT; i++) {
      imgArray[i] = new Image();
    }

    const loadImages = async () => {
      for (let i = 1; i <= FRAME_COUNT; i++) {
        const img = imgArray[i - 1];
        const formattedIndex = i.toString().padStart(3, "0");
        img.src = `/images/mustang-sequence/frame_${formattedIndex}.jpg`;

        const promise = new Promise<void>((resolve) => {
          img.onload = () => {
            loadedCount++;
            setLoadProgress(Math.round((loadedCount / FRAME_COUNT) * 100));
            resolve();
          };
          img.onerror = () => resolve(); // Don't fail entire app on one frame
        });
        promises.push(promise);
      }

      await Promise.all(promises);
      setImages(imgArray);
      setLoading(false);
    };

    loadImages();
  }, []);

  // Draw frame based on scroll
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const canvas = canvasRef.current;
    if (!canvas || images.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const frameIndex = Math.min(
      FRAME_COUNT - 1,
      Math.floor(latest * (FRAME_COUNT - 1))
    );

    const img = images[frameIndex];
    if (!img) return;

    // HDPI Scaling
    const dpr = window.devicePixelRatio || 1;
    // We want the canvas to cover the screen
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Object-fit: cover logic
    const imgRatio = img.width / img.height;
    const canvasRatio = width / height;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
      drawWidth = width;
      drawHeight = width / imgRatio;
      offsetX = 0;
      offsetY = (height - drawHeight) / 2;
    } else {
      drawWidth = height * imgRatio;
      drawHeight = height;
      offsetX = (width - drawWidth) / 2;
      offsetY = 0;
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  });

  // Initial Draw
  useEffect(() => {
    if (!loading && images.length > 0) {
      // Trigger a render for the first frame
      const canvas = canvasRef.current;
      if (canvas && images[0]) {
        // Re-use logic or just force a scroll event? 
        // Let's just manually draw frame 0 for now to ensure no black screen
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const img = images[0];
          const dpr = window.devicePixelRatio || 1;
          const width = window.innerWidth;
          const height = window.innerHeight;
          canvas.width = width * dpr;
          canvas.height = height * dpr;
          ctx.scale(dpr, dpr);

          const imgRatio = img.width / img.height;
          const canvasRatio = width / height;
          let drawWidth, drawHeight, offsetX, offsetY;
          if (canvasRatio > imgRatio) {
            drawWidth = width;
            drawHeight = width / imgRatio;
            offsetX = 0;
            offsetY = (height - drawHeight) / 2;
          } else {
            drawWidth = height * imgRatio;
            drawHeight = height;
            offsetX = (width - drawWidth) / 2;
            offsetY = 0;
          }
          ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
        }
      }
    }
  }, [loading, images]);


  // Text Animations
  // Text Animations
  // Explicit 0 anchors ensure correctness at the top of the page
  // Extended range to 1.0 ensure it stays hidden at the bottom
  // Explicit 0 anchors ensure correctness at the top of the page
  // Extended range with multiple 0 points to prevent floating point interpolation issues
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3, 0.4, 0.99, 1], [1, 1, 0, 0, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -50]);

  const designOpacity = useTransform(scrollYProgress, [0, 0.4, 0.5, 0.7, 0.8, 1], [0, 0, 1, 1, 0, 0]);
  const designY = useTransform(scrollYProgress, [0.4, 0.5], [50, 0]);

  const engineOpacity = useTransform(scrollYProgress, [0, 0.6, 0.75, 0.85, 1], [0, 0, 0, 1, 1]);
  const engineY = useTransform(scrollYProgress, [0.75, 0.85], [50, 0]);






  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-black text-mustang-gold font-rajdhani text-xl">
        LOADING MACHINE... {loadProgress}%
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-[500vh] bg-black">

      {/* Sticky Canvas Container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* HUD Elements (Static) */}
        <div className="absolute top-8 left-8 p-4 border-l-2 border-mustang-gold/50 pl-4 font-rajdhani text-mustang-gold/80 tracking-widest text-sm pointer-events-none z-50">
          <div>SYS.RDY // 1969_FORD_MUSTANG</div>
          <div>SEQ.001 // CINEMATIC_VIEW</div>
        </div>

        {/* Scroll Progress Indicator */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gray-900 z-50">
          <motion.div
            className="h-full bg-mustang-gold shadow-[0_0_10px_rgba(197,160,89,0.8)]"
            style={{ scaleX: scrollYProgress, transformOrigin: "0%" }}
          />
        </div>

        {/* --- HERO PHASE (0-40%) --- */}
        <motion.div
          initial={{ opacity: 1 }}
          style={{ opacity: heroOpacity, y: heroY }}
          className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none z-10 p-6"
        >
          <div className="overflow-hidden mb-2">
            <motion.h2
              initial={{ y: 100 }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
              className="text-mustang-gold font-rajdhani uppercase tracking-[0.3em] text-lg md:text-xl mb-4"
            >
              The Legend Returns
            </motion.h2>
          </div>
          <motion.h1
            initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={{ duration: 1 }}
            className="text-6xl md:text-9xl font-bebas text-white uppercase tracking-tighter leading-none mb-8 text-shadow-glow"
          >
            1969 Ford<br />Mustang
          </motion.h1>
          <motion.button
            initial={{ y: 20 }} animate={{ y: 0 }} transition={{ delay: 1 }}
            className="px-8 py-3 border border-mustang-gold/30 text-mustang-gold font-rajdhani uppercase tracking-widest hover:bg-mustang-gold/10 hover:border-mustang-gold transition-all duration-300 pointer-events-auto backdrop-blur-sm"
          >
            Inquire Now
          </motion.button>
        </motion.div>



        {/* --- DESIGN PHASE (40-75%) --- */}
        <motion.div
          initial={{ opacity: 0 }}
          style={{ opacity: designOpacity, y: designY }}
          className="absolute inset-0 flex items-center justify-end px-6 md:px-24 pointer-events-none z-10"
        >
          <div className="max-w-md text-right border-r-4 border-mustang-gold/50 pr-8 bg-black/40 backdrop-blur-md p-8 rounded-l-lg shadow-2xl">
            <h2 className="text-4xl md:text-6xl font-bebas text-mustang-gold mb-4 tracking-wide">Design</h2>
            <p className="font-rajdhani text-lg md:text-xl text-gray-200 leading-relaxed font-light">
              Timeless fastback silhouette, bold muscle proportions, chrome accents, and unmistakable American attitude.
              <br /><br />
              <span className="text-mustang-gold/80 block mt-2 text-sm tracking-[0.2em] border-t border-gray-700 pt-4">
                PURE. RAW. UNCOMPROMISED.
              </span>
            </p>
          </div>
        </motion.div>

        {/* --- ENGINE PHASE (75-100%) --- */}
        <motion.div
          initial={{ opacity: 0 }}
          style={{ opacity: engineOpacity, y: engineY }}
          className="absolute inset-0 flex items-center justify-start px-6 md:px-24 pointer-events-none z-10"
        >
          <div className="max-w-lg border-l-4 border-mustang-gold/50 pl-8 bg-black/40 backdrop-blur-md p-8 rounded-r-lg shadow-2xl">
            <h2 className="text-4xl md:text-6xl font-bebas text-mustang-gold mb-6 tracking-wide">Powertrain</h2>

            <div className="space-y-6 font-rajdhani">
              <div className="flex items-end justify-between border-b border-gray-700 pb-2">
                <span className="text-gray-400 uppercase tracking-widest text-sm">Engine</span>
                <span className="text-2xl text-white font-bold">Naturally Aspirated V8</span>
              </div>
              <div className="flex items-end justify-between border-b border-gray-700 pb-2">
                <span className="text-gray-400 uppercase tracking-widest text-sm">Era</span>
                <span className="text-2xl text-white font-bold">Late 1960s</span>
              </div>
              <div className="flex items-end justify-between border-b border-gray-700 pb-2">
                <span className="text-gray-400 uppercase tracking-widest text-sm">Character</span>
                <span className="text-2xl text-white font-bold text-mustang-gold">Raw. Mechanical. Analog.</span>
              </div>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
