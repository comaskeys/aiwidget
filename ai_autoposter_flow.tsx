import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

// Helper sleep
const wait = (ms: number) => new Promise((res) => setTimeout(res, ms));

// Villa image as base64 (placeholder: replace with your real encoded image)
const VILLA_IMAGE =
  "data:image/jpeg;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA..."; // truncated for brevity

const HASHTAGS = [
  "#realestate", "#luxuryvilla", "#propertyinvestment", "#dreamhome", "#spanishproperty",
  "#houseforsale", "#villalife", "#holidayhome", "#investmentproperty", "#coastalhome",
  "#golfresort", "#resortliving", "#modernvilla", "#homesweethome", "#househunting",
  "#europeanproperty", "#sunshinecoast", "#retirementhome", "#architecturelovers", "#luxuryliving"
];

export default function AIGenerationFlow() {
  const [link, setLink] = useState("");
  const [step, setStep] = useState(0); // 0=idle, 1=lines, 2=captions, 3=hashtags, 4=images, 5=preview
  const [hashtags, setHashtags] = useState<string[]>([]);

  // Refs for dynamic connectors
  const flowRef = useRef<HTMLDivElement | null>(null);
  const sourceRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = [useRef<HTMLDivElement | null>(null), useRef<HTMLDivElement | null>(null), useRef<HTMLDivElement | null>(null)];
  const [paths, setPaths] = useState<string[]>(["", "", ""]);
  const [svgSize, setSvgSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const cancelLoopRef = useRef(false);

  // Measure and build connector paths that always align
  useEffect(() => {
    function updatePaths() {
      if (!flowRef.current || !sourceRef.current) return;
      const container = flowRef.current.getBoundingClientRect();
      const src = sourceRef.current.getBoundingClientRect();

      // Start: bottom-center of source
      const start = {
        x: src.left - container.left + src.width / 2,
        y: src.bottom - container.top,
      };

      const newPaths: string[] = [];
      itemRefs.forEach((r) => {
        const el = r.current;
        if (!el) {
          newPaths.push("");
          return;
        }
        const rect = el.getBoundingClientRect();
        // End: top-center of each item card
        const end = {
          x: rect.left - container.left + rect.width / 2,
          y: rect.top - container.top,
        };
        const dy = Math.max(80, (end.y - start.y) * 0.6);
        const d = `M ${start.x} ${start.y} C ${start.x} ${start.y + dy}, ${end.x} ${end.y - dy}, ${end.x} ${end.y}`;
        newPaths.push(d);
      });

      setPaths(newPaths);
      setSvgSize({ w: container.width, h: container.height });
    }

    updatePaths();

    const obsTargets = [flowRef.current, sourceRef.current, ...itemRefs.map((r) => r.current)].filter(Boolean) as Element[];
    const ro = new ResizeObserver(updatePaths);
    obsTargets.forEach((t) => ro.observe(t));
    window.addEventListener("resize", updatePaths);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updatePaths);
    };
  }, []);

  // Auto-loop the full demo sequence forever
  useEffect(() => {
    cancelLoopRef.current = false;

    async function runCycle() {
      while (!cancelLoopRef.current) {
        // 1) Auto paste: www.comaskeys.com/ref####
        const digits = Math.floor(1000 + Math.random() * 9000);
        const full = `www.comaskeys.com/ref${digits}`;
        setLink("");
        setStep(0);
        await wait(300);
        for (let i = 0; i < full.length && !cancelLoopRef.current; i++) {
          setLink(full.slice(0, i + 1));
          await wait(40);
        }

        // 2) Draw lines
        setStep(1);
        await wait(900);

        // 3) Glow each branch in sequence
        setStep(2); // AI Captions
        await wait(500);
        setStep(3); // Hashtags
        await wait(500);
        setStep(4); // Images
        await wait(500);

        // Pick random hashtags (5 unique)
        const shuffled = [...HASHTAGS].sort(() => 0.5 - Math.random());
        setHashtags(shuffled.slice(0, 5));

        // 4) Show preview
        setStep(5);
        await wait(3000);

        // 5) Reset to run again
        setStep(0);
        await wait(600);
      }
    }

    runCycle();

    return () => {
      cancelLoopRef.current = true;
    };
  }, []);

  return (
    <div className="w-full flex flex-col items-center text-white bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] py-16 px-4 font-sans">
      {/* Paste Bar */}
      <div className="max-w-2xl w-full flex items-center space-x-2">
        <Input
          placeholder="Paste your product link here..."
          value={link}
          onChange={(e) => setLink(e.target.value)}
          className="flex-1 rounded-2xl border border-purple-500 bg-black/30 text-white placeholder-gray-400 focus:ring-2 focus:ring-pink-500"
        />
        <Button onClick={() => setStep(0)} className="rounded-2xl bg-pink-600 hover:bg-pink-700 px-6 font-medium text-white">Reset</Button>
      </div>

      {/* Flow Section */}
      <div ref={flowRef} className="relative flex flex-col items-center mt-20 w-full max-w-5xl">
        {/* Central Sparkle Icon */}
        <motion.div
          ref={sourceRef}
          initial={{ scale: 0 }}
          animate={{ scale: step > 0 ? 1 : 0 }}
          transition={{ type: "spring", stiffness: 120 }}
          className="rounded-full bg-pink-600 p-5 shadow-lg z-10"
        >
          <Sparkles className="w-8 h-8" />
        </motion.div>

        {/* Responsive Curved Connectors */}
        <svg
          className="absolute inset-0 pointer-events-none"
          width={svgSize.w}
          height={svgSize.h}
          viewBox={`0 0 ${svgSize.w} ${svgSize.h}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {paths.map((d, i) => (
            <motion.path
              key={i}
              d={d}
              stroke="url(#grad1)"
              strokeWidth="2"
              fill="transparent"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: step >= 1 ? 1 : 0, opacity: step >= 1 ? 1 : 0 }}
              transition={{ duration: 0.9, delay: i * 0.15 }}
            />
          ))}
          {paths.map((d, i) => {
            const end = /([\d.]+)\s([\d.]+)$/.exec(d);
            if (!end) return null;
            const [_, x, y] = end;
            return (
              <motion.circle
                key={`dot-${i}`}
                cx={Number(x)}
                cy={Number(y)}
                r="3"
                fill="#ec4899"
                initial={{ opacity: 0 }}
                animate={{ opacity: step >= 1 ? 1 : 0 }}
                transition={{ delay: 0.4 + i * 0.2 }}
              />
            );
          })}
          <defs>
            <linearGradient id="grad1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
        </svg>

        {/* Branch Items */}
        <div className="flex justify-between w-full max-w-3xl mt-16 z-10">
          {['AI Captions', 'Hashtags', 'Images'].map((item, i) => {
            const active = step >= i + 2;
            return (
              <motion.div
                key={i}
                ref={itemRefs[i]}
                className="flex flex-col items-center"
                initial={{ opacity: 0.4, scale: 0.9 }}
                animate={{
                  opacity: active ? 1 : 0.4,
                  scale: active ? 1 : 0.9,
                  boxShadow: active ? "0px 0px 30px rgba(236,72,153,0.45)" : "0px 0px 0px rgba(0,0,0,0)",
                }}
                transition={{ duration: 0.4, delay: i * 0.35 }}
              >
                <div className={`rounded-2xl border px-8 py-4 text-base font-semibold tracking-wide backdrop-blur-sm ${active ? 'border-pink-500' : 'border-purple-500'} bg-black/30`}>
                  {item}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* AI Generation Preview Title */}
        <h2 className="mt-20 text-3xl font-bold tracking-wide text-pink-400 font-sans uppercase">
          AI GENERATION PREVIEW
        </h2>

        {/* Placeholder / Result Preview */}
        <div className="mt-6 max-w-md w-full rounded-2xl overflow-hidden border border-purple-500 bg-black/40 shadow-2xl min-h-[320px] flex items-center justify-center">
          {step >= 5 ? (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="w-full"
            >
              <Card className="w-full rounded-2xl overflow-hidden border-0 bg-transparent shadow-none">
                <CardContent className="p-0">
                  <img
                    src={VILLA_IMAGE}
                    alt="Generated Preview"
                    className="w-full h-56 object-cover"
                  />
                  <div className="p-5 space-y-3">
                    <p className="text-base leading-relaxed text-gray-200">
                      🏡 Modern 4-bedroom villa for sale in the prestigious La Manga Club.<br/>
                      ✨ €840,000<br/>
                      ✨ 248m² build • 570m² plot • Private Pool<br/>
                      📞 DM / visit https://app.theaiautoposter.com/l/DZgRxIUP
                    </p>
                    <div className="flex flex-wrap gap-2 text-sm text-pink-400 font-medium">
                      {hashtags.map((tag, idx) => (
                        <span key={idx}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <span className="text-gray-500 italic">Waiting for AI generation...</span>
          )}
        </div>
      </div>
    </div>
  );
}
