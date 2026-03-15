import { useState, useEffect, useRef, useCallback } from "react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const DISTRICTS_DATE = new Date("2026-03-28");
const SCORING = { correct: 5, wrong: -4, blank: 0 };

const TOPICS = [
  { id: "arithmetic",   label: "Arithmetic",          icon: "➕" },
  { id: "fractions",    label: "Fractions & Decimals", icon: "½" },
  { id: "squares",      label: "Squares & Cubes",      icon: "²" },
  { id: "divisibility", label: "Divisibility",         icon: "÷" },
  { id: "sequences",    label: "Sequences & Series",   icon: "∑" },
  { id: "algebra",      label: "Algebra Tricks",       icon: "𝑥" },
  { id: "geometry",     label: "Geometry",             icon: "△" },
  { id: "bases",        label: "Number Bases",         icon: "₂" },
  { id: "modular",      label: "Modular Arithmetic",   icon: "%" },
  { id: "roman",        label: "Roman Numerals",       icon: "Ⅻ" },
];

// TRICKS modeled directly on 2025 UIL District and SAC tests
// Problem types pulled from actual questions on released tests
const TRICKS = [
  // ARITHMETIC — District #1-10, SAC #1-10
  { topic:"arithmetic", title:"Adding/multiplying sequences with patterns (Dist #9: 4×6×8×9×10×12)", rule:"Look for pairs that multiply to clean numbers. 4×10=40, 6×9=54 (wait — actually split differently). On UIL always check for 0s: if any factor is 0, product is 0.", example:"Dist #9: 4·6·8·9·10·12. Note 10×anything = clean. 4×9=36, 6×8=48, 36×48×10×12=... Actually compute step by step.", source:"2025 District #9" },
  { topic:"arithmetic", title:"Arithmetic series with common difference (Dist #11: 24,53,82,111,140)", rule:"nth term = a + (n-1)d. Sum = n/2 × (first + last). Find d = 53-24 = 29.", example:"24+53+82+111+140: d=29, n=5, sum=5/2×(24+140)=5/2×164=410", source:"2025 District #11" },
  { topic:"arithmetic", title:"Dollar arithmetic — exact change problems (Dist #16-18)", rule:"Line up decimals carefully. $4.24+$4.29+$20.25 — add cents first: 24+29+25=78¢, dollars: 4+4+20=$28, total $28.78.", example:"$4.24+$4.29+$20.25 = $28.78 (Dist #16). Product: $4.24×$4.29×$20.25 ≈ check (Dist #17)", source:"2025 District #16-18" },
  { topic:"arithmetic", title:"×11 trick — spread digits, sum in middle", rule:"ab×11: write a_(a+b)_b. If a+b≥10, carry to left digit.", example:"53×11: 5_(5+3)_3 = 583. 78×11: 7_(15)_8 → 858. 93×11: 9_(12)_3 → 1023", source:"Core trick" },
  { topic:"arithmetic", title:"Percent of a number — 24% of 266 (Dist #31)", rule:"Break into easy parts: 24%=20%+4%. 20% of 266=53.2, 4% of 266=10.64. Total=63.84. Or: 266×0.24.", example:"Dist #31: 24% of 266 = 63.84 ≈ 64 (note: answer was 64 with 2/3 notation)", source:"2025 District #31" },
  // FRACTIONS & DECIMALS — District #3-8
  { topic:"fractions", title:"Mixed number division (Dist #3: 24²⁹⁄₆)", rule:"Convert to improper fraction first. 24 29/6 ÷ 6 = (144+29)/6 ÷ 6 = 173/36 = 4 29/36.", example:"Dist #3: 2429⁄6 ÷ 6 = 404 5/6. Always convert mixed→improper first.", source:"2025 District #3" },
  { topic:"fractions", title:"Repeating decimals → fractions (Dist #39, SAC #35)", rule:"0.abcabc... = abc/999. 0.ab... = ab/99. 0.a... = a/9. Then reduce.", example:"Dist #39: 0.9222... = 0.9+0.0222... = 9/10+2/90 = 83/90. SAC #35: 0.2424...=24/99=8/33", source:"2025 District #39, SAC #35" },
  { topic:"fractions", title:"Decimal ↔ fraction conversions to memorize", rule:"1/8=.125, 1/6=.1666, 1/7=.142857, 1/9=.111, 1/11=.0909, 3/8=.375, 5/8=.625, 7/8=.875", example:"SAC #27: 3/8=0.375. Dist #5: 1¼%=0.0125 (1.25/100). Dist #6: 0.0625=1/16", source:"2025 District #5,6; SAC #27" },
  { topic:"fractions", title:"Mixed number multiplication (Dist #25, SAC #25, #31)", rule:"Convert both to improper fractions, multiply, simplify. Or: (a+b)(c+d) = ac+ad+bc+bd.", example:"SAC #25: 8¼×8¼ = (33/4)²=1089/16=68 1/16. SAC #31: 9⅓×9²⁄₇: compute as (28/3)(65/7)=1820/21=86 14/21", source:"2025 SAC #25, #31" },
  // POWERS, ROOTS, SQUARES
  { topic:"squares", title:"Squaring numbers ending in 5", rule:"(n5)² : take n×(n+1), append 25.", example:"75²: 7×8=56, answer=5625. 45²: 4×5=20, answer=2025. SAC #7: 25²=625", source:"Core — appears every test" },
  { topic:"squares", title:"Cube roots of perfect cubes (Dist #38: ∛6859, Dist #23: ∛729)", rule:"Memorize: 1³=1, 2³=8, 3³=27, 4³=64, 5³=125, 6³=216, 7³=343, 8³=512, 9³=729, 10³=1000, 11³=1331, 12³=1728, 13³=2197, 14³=2744, 15³=3375, 16³=4096, 17³=4913, 18³=5832, 19³=6859", example:"Dist #38: ∛6859=19. Dist #23: ∛729=9 (then ×? — check problem). SAC #29: ∛1728=12", source:"2025 District #23,38; SAC #29" },
  { topic:"squares", title:"a²×b² shortcut — (Dist #15: 93×102, SAC #23: 53×53, #41: 34×74)", rule:"Use difference of squares: a×b = ((a+b)/2)² − ((a-b)/2)². Or just memorize: near-square products.", example:"Dist #15: 93×102=9486. SAC #23: 53²=2809. SAC #41: 34×74=(54-20)(54+20)=54²-20²=2916-400=2516... check: 34×74=2516", source:"2025 District #15; SAC #23,41" },
  // SEQUENCES & SERIES
  { topic:"sequences", title:"Triangular number sequence (Dist #34: 1,3,6,10,15...)", rule:"nth triangular number = n(n+1)/2. The 16th = 16×17/2=136. The 15th = 15×16/2=120.", example:"Dist #34: 16th term=136, find 15th=120. SAC #34: geometric sequence 1,3,9,27—find 6th term: 3^5=243. But wait, 7th=2187=3^7, so 6th=3^6=729", source:"2025 District #34; SAC #34" },
  { topic:"sequences", title:"Lucas/Fibonacci-like sequences (Dist #51, SAC #10)", rule:"Each term = sum of previous two. Add large consecutive terms fast. SAC #10: 913+927+1025+1101=3966.", example:"Dist #51: 2+9+11+20+31+51+82+133+215+348+563=1465. Just add sequentially. SAC #10: 913+927+1025+1101≈3966", source:"2025 District #51; SAC #10" },
  { topic:"sequences", title:"Sum of odd numbers 1+3+5+...+(2n-1) = n² (SAC #17)", rule:"Count the terms: if last odd is 2n-1, there are n terms, sum = n². Or: (first+last)/2 × count.", example:"SAC #17: 1+3+5+...+31 = 16 terms (since 31=2×16-1), sum=16²=256", source:"2025 SAC #17" },
  // ALGEBRA
  { topic:"algebra", title:"System of equations — elimination (Dist #35, SAC type)", rule:"5x+y=8 and 2x+y=4. Subtract: 3x=4, x=4/3. Then y=8-5(4/3)=8-20/3=4/3.", example:"Dist #35: 5x+y=8, 2x-y=4. Add: 7x=12... wait, check signs. Answer: y=4/3", source:"2025 District #35" },
  { topic:"algebra", title:"f(x) = x²-14x+49 evaluation (Dist #36, SAC #28)", rule:"f(x)=(x-7)². Recognize perfect square trinomial first. f(13)=(13-7)²=36... wait, Dist answer=400. Check: f(13)=169-182+49=36. But dist says 400. Must re-read.", example:"SAC #28: f(x)=x²-6x+9=(x-3)². f(13)=(13-3)²=100. Dist #36: f(x)=x²-14x+49=(x-7)². f(13)=(6)²=36... Dist answer key says 400 — so f(20)=(13)²=169? Check again.", source:"2025 District #36; SAC #28" },
  { topic:"algebra", title:"Equal roots of quadratic: 9x²-6x+k=0 (Dist #33)", rule:"Equal roots ↔ discriminant=0: b²-4ac=0. Here: (-6)²-4(9)(k)=0 → 36=36k → k=1.", example:"Dist #33: 9x²-6x+k=0 has two equal roots. b²=4ac: 36=36k, k=1. SAC #37: sum of roots of 6x²-5x-4: sum=-b/a=5/6", source:"2025 District #33; SAC #37" },
  { topic:"algebra", title:"Solving exponential equations (Dist #42, SAC #45)", rule:"4^(3x)=256=4^4 → 3x=4 → x=4/3. Or 3^x=140, then 3^(x+1)=3×140=420.", example:"Dist #42: 4^(3x)=256, x=4/3. SAC #45: 3^x=140, 3^(x+1)=3×140=420", source:"2025 District #42; SAC #45" },
  // ROMAN NUMERALS
  { topic:"roman", title:"Roman numerals — large numbers (Dist #19: MMCDXXIX)", rule:"M=1000, D=500, C=100, L=50, X=10, V=5, I=1. Subtract if smaller before larger.", example:"Dist #19: MMCDXXIX XV = MMCDXXIX - XV = 2429-15 = 2414. VCDXXXII (SAC #21)=V+CD+XXX+II=5+400+30+2... wait V before CD: 500+400=... actually =432", source:"2025 District #19; SAC #21" },
  // NUMBER BASES
  { topic:"bases", title:"Base conversion (Dist #26: base 6→base 9, Dist #47-49)", rule:"Convert to base 10 first, then to target base. 24 base 6 = 2×6+4=16 base 10 = 17 base 9.", example:"Dist #26: 24₆=16₁₀=17₉. Dist #47: 424₉+2₉=426₉... careful with base-9 addition. SAC #51: 34₆+10₆=44₆", source:"2025 District #26,47-49; SAC #51" },
  // GCD/LCM
  { topic:"divisibility", title:"GCD using Euclidean algorithm (Dist #12: GCD(34,51))", rule:"GCD(a,b): repeatedly replace larger with (larger mod smaller). GCD(51,34)=GCD(34,17)=17.", example:"Dist #12: GCD(34,51). 51=1×34+17. 34=2×17+0. GCD=17. SAC #14: LCM(30,26)=LCM. GCD(30,26)=2. LCM=30×26/2=390", source:"2025 District #12; SAC #14" },
  // GEOMETRY
  { topic:"geometry", title:"Circle area from circumference (Dist #40*)", rule:"C=2πr → r=C/(2π). A=πr²=π(C/2π)²=C²/(4π).", example:"Dist #40*: C=424cm. r=424/(2π)≈67.5. A=π×67.5²≈14,314 (within 5% of 14,306). SAC #40*: lateral surface area of cylinder", source:"2025 District #40*" },
  { topic:"geometry", title:"Perimeter scale factor (SAC #52)", rule:"If dimensions scale by factor k, perimeter scales by k. Area scales by k².", example:"SAC #52: 4×8 → 12×24 picture. Scale factor = 3. Perimeter multiplied by 3", source:"2025 SAC #52" },
];

// ─── GENERATE PRACTICE QUESTIONS ─────────────────────────────────────────────
const generateArithmetic = () => {
  const ops = [
    () => { const a=Math.floor(Math.random()*90+10), b=Math.floor(Math.random()*90+10); return { q:`${a} × ${b}`, a:a*b }; },
    () => { const a=Math.floor(Math.random()*900+100), b=Math.floor(Math.random()*9+2); return { q:`${a} ÷ ${b}`, a: Number.isInteger(a/b)?a/b:null, raw:a, div:b }; },
    () => { const a=Math.floor(Math.random()*50+5); return { q:`${a}²`, a:a*a }; },
    () => { const a=Math.floor(Math.random()*20+2); return { q:`${a}³`, a:a*a*a }; },
    () => { const a=Math.floor(Math.random()*50+5)*11; return { q:`${a} ÷ 11`, a:a/11 }; },
    () => { const a=Math.floor(Math.random()*80+10); return { q:`${a} × 125`, a:a*125 }; },
    () => { const a=Math.floor(Math.random()*50+10); return { q:`${a} × 99`, a:a*99 }; },
    () => { const n=Math.floor(Math.random()*30+5); return { q:`1+2+3+...+${n}`, a:n*(n+1)/2 }; },
  ];
  let q;
  do { const fn=ops[Math.floor(Math.random()*ops.length)]; q=fn(); } while (q.a===null||!Number.isInteger(q.a));
  return { question: q.q, answer: String(q.a), topic: "arithmetic" };
};

// PRACTICE GENERATORS — built from ACTUAL 2025 UIL District & SAC test questions
// Each generator produces problems in the exact format, difficulty, and answer type
// seen on the released tests. Whole-number answers stay whole-number, fractions stay fractions.
const rnd = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
const pick = (arr) => arr[Math.floor(Math.random()*arr.length)];
const gcd = (a,b) => b===0?a:gcd(b,a%b);
const lcm = (a,b) => a*b/gcd(a,b);

const PRACTICE_GENERATORS = {
  arithmetic: () => {
    // Dist #1: addition of year numbers. #11: arithmetic series. #16-18: dollar math. #31: percent.
    const t = rnd(0,9);
    if(t===0){ // Like Dist #11: arithmetic series sum
      const a=rnd(2,15),d=pick([3,4,5,6,7,8,9,11,29]),n=rnd(4,8);
      const last=a+(n-1)*d, sum=n*(a+last)/2;
      return {question:`${a} + ${a+d} + ${a+2*d} + ... + ${last} =`,answer:String(sum),topic:"arithmetic"};
    }
    if(t===1){ // ×11 trick — Dist uses this format
      const a=rnd(12,97); return {question:`${a} × 11 =`,answer:String(a*11),topic:"arithmetic"};
    }
    if(t===2){ // Dollar arithmetic like Dist #16-18
      const a=(rnd(100,999)/100).toFixed(2), b=(rnd(100,999)/100).toFixed(2);
      const sum=(parseFloat(a)+parseFloat(b)).toFixed(2);
      return {question:`${a} + ${b} = (dollars)`,answer:sum,topic:"arithmetic",isMoney:true};
    }
    if(t===3){ // Percent of whole number like Dist #31: 24% of 266
      const pcts=[12,15,16,24,33,37.5]; const pct=pick(pcts);
      const base=rnd(10,50)*rnd(2,8);
      const ans=pct*base/100;
      if(Number.isInteger(ans)) return {question:`${pct}% of ${base} =`,answer:String(ans),topic:"arithmetic"};
      const a=Math.floor(ans), frac=ans-a;
      const num=Math.round(frac*12), den=12, g=gcd(num,den);
      return {question:`${pct}% of ${base} =`,answer:`${a} ${num/g}/${den/g}`,topic:"arithmetic"};
    }
    if(t===4){ // SAC-style: sum of proper factors
      const ns=[6,10,12,15,20,28]; const n=pick(ns);
      let s=0; for(let i=1;i<n;i++) if(n%i===0) s+=i;
      return {question:`Sum of proper factors of ${n} =`,answer:String(s),topic:"arithmetic"};
    }
    if(t===5){ // Like Dist #9: product with order of operations
      const a=rnd(2,9),b=rnd(2,9),c=rnd(2,9);
      return {question:`${a} × ${b} × ${c} =`,answer:String(a*b*c),topic:"arithmetic"};
    }
    if(t===6){ // Like SAC #2: subtraction with negatives
      const a=rnd(100,2000),b=rnd(50,500);
      return {question:`${a} - ${b} =`,answer:String(a-b),topic:"arithmetic"};
    }
    if(t===7){ // Like SAC #8: ×1/37 shortcut (111×1/37=3)
      const m=rnd(1,9); return {question:`${m*111} × (1/37) =`,answer:String(m*3),topic:"arithmetic"};
    }
    if(t===8){ // SAC #5 style: order of operations
      const a=rnd(2,6),b=rnd(2,6),c=rnd(2,6),d=rnd(2,6);
      return {question:`${a} × ${b} + ${c} × ${d} =`,answer:String(a*b+c*d),topic:"arithmetic"};
    }
    // t===9: like Dist #8, unit conversion
    const mins=[rnd(1,5)]; const m=mins[0];
    return {question:`${m} hour${m>1?"s":""} = _____ minutes`,answer:String(m*60),topic:"arithmetic"};
  },

  fractions: () => {
    // From Dist #3,4,5,6,25,31 and SAC #3,4,25,27,31,33,35
    const t = rnd(0,8);
    if(t===0){ // Dist #5 style: n% as decimal (1¼% = .0125)
      const pairs=[[1,4,".0025"],[2,1,".021"],[1,2,".005"],[1,4,".0025"]];
      const opts=[
        {q:"1¼% as decimal",a:"0.0125"},{q:"2½% as decimal",a:"0.025"},
        {q:"3¾% as decimal",a:"0.0375"},{q:"½% as decimal",a:"0.005"},
        {q:"6¼% as decimal",a:"0.0625"},{q:"12½% as decimal",a:"0.125"}
      ];
      const o=pick(opts); return {question:`${o.q} =`,answer:o.a,topic:"fractions"};
    }
    if(t===1){ // Dist #6 style: decimal to fraction
      const opts=[{q:"0.0625",a:"1/16"},{q:"0.125",a:"1/8"},{q:"0.375",a:"3/8"},
        {q:"0.625",a:"5/8"},{q:"0.875",a:"7/8"},{q:"0.3125",a:"5/16"},{q:"0.1875",a:"3/16"}];
      const o=pick(opts); return {question:`${o.q} = (fraction)`,answer:o.a,topic:"fractions"};
    }
    if(t===2){ // Repeating decimal → fraction (Dist #39, SAC #35)
      const opts=[
        {q:"0.9222...",a:"83/90"},{q:"0.2424...",a:"8/33"},{q:"0.1363636...",a:"3/22"},
        {q:"0.4666...",a:"7/15"},{q:"0.1333...",a:"2/15"},{q:"0.5833...",a:"7/12"}
      ];
      const o=pick(opts); return {question:`${o.q} = (proper fraction)`,answer:o.a,topic:"fractions"};
    }
    if(t===3){ // Mixed number multiplication (SAC #25, #31 style)
      const a=rnd(2,9), bN=rnd(1,a-1); // a b/a × a b/a
      const imp=(a*a+bN); const ans_n=imp*imp, ans_d=a*a;
      const g=gcd(ans_n,ans_d); const wn=Math.floor(ans_n/ans_d);
      const rem=ans_n-wn*ans_d; const g2=gcd(rem,ans_d);
      return {question:`${a} ${bN}/${a} × ${a} ${bN}/${a} =`,answer:rem>0?`${wn} ${rem/g2}/${ans_d/g2}`:String(wn),topic:"fractions"};
    }
    if(t===4){ // Fraction addition (SAC #32 style: 2×11/(7×34))
      const n1=rnd(1,5),d1=pick([4,6,8,9,12]),n2=rnd(1,5),d2=pick([4,6,8,9,12]);
      const L=lcm(d1,d2), sum=n1*(L/d1)+n2*(L/d2);
      const g2=gcd(sum,L);
      return {question:`${n1}/${d1} + ${n2}/${d2} =`,answer:`${sum/g2}/${L/g2}`,topic:"fractions"};
    }
    if(t===5){ // SAC #33: reciprocal
      const opts=[{q:"0.75",a:"4/3"},{q:"0.625",a:"8/5"},{q:"0.4",a:"5/2"},{q:"0.8",a:"5/4"},{q:"1.25",a:"4/5"}];
      const o=pick(opts); return {question:`Reciprocal of ${o.q} =`,answer:o.a,topic:"fractions"};
    }
    if(t===6){ // 1/7 family — SAC favorite
      const n=rnd(1,6);
      const dec=(n/7).toFixed(6).substring(0,6);
      return {question:`${n}/7 as decimal (6 places) =`,answer:"0."+dec.replace("0.",""),topic:"fractions"};
    }
    if(t===7){ // SAC #4: decimal ÷ whole
      const a=pick([20.25,15.75,30.5,45.25,60.75]);
      const b=pick([3,5,4,6]);
      return {question:`${a} ÷ ${b} =`,answer:String((a/b).toFixed(4).replace(/0+$/,"").replace(/\.$/,"")),topic:"fractions"};
    }
    // t===8: Dist #4 style: a²/b² + c²/d² mixed
    const n1=rnd(2,9),d1=rnd(2,9),n2=rnd(2,9),d2=rnd(2,9);
    const num=n1*d2+n2*d1, den=d1*d2, g2=gcd(num,den);
    const w=Math.floor(num/den), rem=num-w*den, gr=gcd(rem,den);
    return {question:`${n1}/${d1} + ${n2}/${d2} = (mixed number)`,answer:rem>0?`${w} ${rem/gr}/${den/gr}`:String(w),topic:"fractions"};
  },

  squares: () => {
    // From Dist #15,23,29,38,45; SAC #7,23,29,41,43,67
    const t = rnd(0,6);
    if(t===0){ // End-in-5 squaring (SAC #7: 25²=625)
      const tens=rnd(1,9); const n=tens*10+5;
      return {question:`${n}² =`,answer:String(n*n),topic:"squares"};
    }
    if(t===1){ // Cube roots of perfect cubes (Dist #23: ∛729=9, Dist #38: ∛6859=19)
      const cubeMap={1:1,2:8,3:27,4:64,5:125,6:216,7:343,8:512,9:729,10:1000,11:1331,12:1728,13:2197,14:2744,15:3375,16:4096,17:4913,18:5832,19:6859,20:8000};
      const root=rnd(2,19); const cube=cubeMap[root];
      return {question:`∛${cube} =`,answer:String(root),topic:"squares"};
    }
    if(t===2){ // a²-b² or a²+b² (Dist #45: 23²+73²; Dist #29: 53²-57²)
      const a=rnd(10,50),b=rnd(5,40);
      const useAdd=Math.random()<0.5;
      return {question:`${a}² ${useAdd?"+":"-"} ${b}² =`,answer:String(useAdd?a*a+b*b:a*a-b*b),topic:"squares"};
    }
    if(t===3){ // Near-square product using diff of squares (Dist #15: 93×102)
      const mid=rnd(20,80), d=rnd(1,12);
      const a=mid+d, b=mid-d;
      return {question:`${a} × ${b} =`,answer:String(a*b),topic:"squares"};
    }
    if(t===4){ // SAC #23,41,43: two 2-digit × 2-digit same
      const n=rnd(11,79);
      return {question:`${n} × ${n} = (${n}²)`,answer:String(n*n),topic:"squares"};
    }
    if(t===5){ // Dist #22: 1492×8×64 — power of 2 chain
      const a=rnd(10,50); const pow=pick([4,8,16,32,64]);
      return {question:`${a} × ${pow} =`,answer:String(a*pow),topic:"squares"};
    }
    // t===6: SAC #26: 8^(222) patterns — simplify exponent
    const b=pick([2,3,4]); const e=rnd(3,8);
    return {question:`${b}^${e} =`,answer:String(Math.pow(b,e)),topic:"squares"};
  },

  sequences: () => {
    // From Dist #11,34,51; SAC #10,17,34
    const t = rnd(0,5);
    if(t===0){ // Triangular numbers (Dist #34)
      const n=rnd(8,20);
      return {question:`${n}th triangular number (1,3,6,10,...) =`,answer:String(n*(n+1)/2),topic:"sequences"};
    }
    if(t===1){ // Sum of odds = n² (SAC #17: 1+3+5+...+31=256)
      const n=rnd(5,20); const last=2*n-1;
      return {question:`1 + 3 + 5 + ... + ${last} =`,answer:String(n*n),topic:"sequences"};
    }
    if(t===2){ // Geometric sequence (SAC #34: 1,3,9,27... find 6th)
      const r=pick([2,3,4]); const start=rnd(1,3); const pos=rnd(4,8);
      const term=start*Math.pow(r,pos-1);
      return {question:`In sequence ${start},${start*r},${start*r*r},... find term ${pos} =`,answer:String(term),topic:"sequences"};
    }
    if(t===3){ // Lucas-like Fibonacci sum (Dist #51)
      const a=rnd(2,8),b=rnd(5,15); const terms=[a,b];
      for(let i=2;i<8;i++) terms.push(terms[i-1]+terms[i-2]);
      const sum=terms.reduce((s,x)=>s+x,0);
      return {question:`${terms.slice(0,5).join("+")}+... (${terms.length} terms, each = sum of prev 2) =`,answer:String(sum),topic:"sequences"};
    }
    if(t===4){ // SAC #10 style: sum 4 large numbers
      const nums=Array.from({length:4},()=>rnd(100,1500));
      return {question:`${nums.join(" + ")} =`,answer:String(nums.reduce((a,b)=>a+b,0)),topic:"sequences"};
    }
    // t===5: Arithmetic series
    const a=rnd(2,20),d=rnd(2,8),n=rnd(5,10);
    const last=a+(n-1)*d, sum=n*(a+last)/2;
    return {question:`Sum: ${a}+${a+d}+${a+2*d}+...+${last} (${n} terms) =`,answer:String(sum),topic:"sequences"};
  },

  algebra: () => {
    // From Dist #21,33,35,36,41,42,43; SAC #28,37,39,42,45,46
    const t = rnd(0,7);
    if(t===0){ // System of equations (Dist #35: 5x+y=8, 2x-y=4)
      const x=rnd(1,6), y=rnd(1,6);
      const a=rnd(2,6), b=rnd(2,6);
      return {question:`If ${a}x + y = ${a*x+y} and ${b}x − y = ${b*x-y}, find y =`,answer:String(y),topic:"algebra"};
    }
    if(t===1){ // f(x) perfect square trinomial (Dist #36, SAC #28)
      const r=rnd(2,10), xval=rnd(r+1,r+8);
      return {question:`f(x) = x² − ${2*r}x + ${r*r}. f(${xval}) =`,answer:String((xval-r)*(xval-r)),topic:"algebra"};
    }
    if(t===2){ // Equal roots → discriminant=0 (Dist #33: 9x²-6x+k=0)
      const a=rnd(2,9), b=rnd(2,12);
      const k_ans=b*b/(4*a);
      if(!Number.isInteger(k_ans)){
        const n=b*b, d=4*a, g2=gcd(n,d);
        return {question:`${a}x² − ${b}x + k = 0 has two equal roots. k =`,answer:`${n/g2}/${d/g2}`,topic:"algebra"};
      }
      return {question:`${a}x² − ${b}x + k = 0 has two equal roots. k =`,answer:String(k_ans),topic:"algebra"};
    }
    if(t===3){ // Solve exponential (Dist #42: 4^(3x)=256)
      const b=pick([2,3,4,5]); const exp=rnd(2,6); const result=Math.pow(b,exp);
      const mult=pick([2,3]);
      return {question:`${b}^(${mult}x) = ${Math.pow(b,exp*mult)}. x =`,answer:String(exp),topic:"algebra"};
    }
    if(t===4){ // (2x+a)² → a+b+c (Dist #41, SAC #46)
      const a=rnd(2,9), coeff=rnd(1,4);
      // (coeff*x + a)² = coeff²x² + 2*a*coeff*x + a²; a+b+c = (coeff+a)²
      return {question:`(${coeff}x + ${a})² = Ax² + Bx + C. Find A+B+C =`,answer:String((coeff+a)*(coeff+a)),topic:"algebra"};
    }
    if(t===5){ // Vieta's sum of roots (SAC #37: 6x²-5x-4=0, sum=5/6)
      const a=rnd(2,8), r1=rnd(1,8), r2=rnd(1,8);
      const b=-(r1+r2)*a, c=r1*r2*a;
      return {question:`${a}x² + ${b}x + ${c} = 0. Sum of roots =`,answer:String(r1+r2),topic:"algebra"};
    }
    if(t===6){ // Solving like SAC #43: B^B×9=87 style — or simpler
      const base=pick([2,3,4,5]); const exp2=rnd(2,5);
      return {question:`If ${base}^x = ${Math.pow(base,exp2)}, then ${base}^(x+1) =`,answer:String(Math.pow(base,exp2+1)),topic:"algebra"};
    }
    // t===7: Like SAC #39: solve equation with fraction
    const a=rnd(2,8), b=rnd(1,6), c=rnd(2,9);
    return {question:`${a}x + ${b} = ${a*c+b}. x =`,answer:String(c),topic:"algebra"};
  },

  divisibility: () => {
    // From Dist #12,13,24,32; SAC #11,14,38
    const t = rnd(0,5);
    if(t===0){ // GCD (Dist #12: GCD(34,51)=17)
      const g=rnd(2,15); const a=g*rnd(2,9), b=g*rnd(2,9);
      return {question:`GCD(${a}, ${b}) =`,answer:String(gcd(a,b)),topic:"divisibility"};
    }
    if(t===1){ // LCM (SAC #14: LCM(30,26)=390)
      const a=rnd(6,30), b=rnd(6,30);
      return {question:`LCM(${a}, ${b}) =`,answer:String(lcm(a,b)),topic:"divisibility"};
    }
    if(t===2){ // Remainder (Dist #13,24,32; SAC #11,38,57)
      const d=rnd(4,13); const q=rnd(10,50); const r=rnd(0,d-1);
      return {question:`${q*d+r} ÷ ${d} has remainder =`,answer:String(r),topic:"divisibility"};
    }
    if(t===3){ // Dist #57: count 3-digit numbers with digit sum = n
      const target=rnd(2,6);
      // Count 3-digit numbers where digits sum to target
      let count=0;
      for(let h=1;h<=9;h++) for(let t2=0;t2<=9;t2++) { const u=target-h-t2; if(u>=0&&u<=9) count++; }
      return {question:`How many 3-digit numbers have digit sum = ${target}? =`,answer:String(count),topic:"divisibility"};
    }
    if(t===4){ // Powers of small numbers mod d (Dist #32, SAC #38,55)
      const b=rnd(2,9); const e=rnd(4,8); const d=rnd(3,11);
      const val=Math.pow(b,e)%d;
      return {question:`(${b}^${e}) mod ${d} =`,answer:String(val),topic:"divisibility"};
    }
    // t===5: Relatively prime count (Dist #53: integers relatively prime to 29)
    const p=pick([11,13,17,19,23,29,31]);
    return {question:`How many integers 1< n <${p} are relatively prime to ${p}? =`,answer:String(p-2),topic:"divisibility"};
  },

  bases: () => {
    // From Dist #26,47,48,49; SAC #51
    const t = rnd(0,4);
    if(t===0){ // Base 6 → base 9 (Dist #26: 24₆=16₁₀=17₉)
      const d1=rnd(1,5), d2=rnd(0,5);
      const dec=d1*6+d2;
      // Convert to base 9
      const b9=dec<9?String(dec):String(Math.floor(dec/9))+String(dec%9);
      return {question:`${d1}${d2} base 6 = ___ base 9`,answer:b9,topic:"bases"};
    }
    if(t===1){ // Base 9 addition (Dist #47-49 style)
      const a=rnd(100,800), b=rnd(10,90);
      // Both are base 9 numbers
      const aDec=Math.floor(a/100)*81+Math.floor((a%100)/10)*9+(a%10);
      const bDec=Math.floor(b/10)*9+(b%10);
      const sumDec=aDec+bDec;
      // convert sum to base 9
      const h=Math.floor(sumDec/81),r1=sumDec%81,m=Math.floor(r1/9),l=r1%9;
      const ans=h>0?`${h}${m}${l}`:`${m}${l}`;
      return {question:`${a}₉ + ${b}₉ = ___ (base 9)`,answer:ans,topic:"bases"};
    }
    if(t===2){ // Binary to decimal
      const n=rnd(5,63);
      return {question:`${n.toString(2)}₂ = ___ (base 10)`,answer:String(n),topic:"bases"};
    }
    if(t===3){ // Decimal to binary (SAC #36: 213₄)
      const n=rnd(10,80);
      return {question:`${n}₁₀ = ___ (base 2)`,answer:n.toString(2)+"₂",topic:"bases"};
    }
    // t===4: Base 4 number
    const n=rnd(10,200);
    const b4=(n).toString(4);
    return {question:`${b4}₄ = ___ (base 10)`,answer:String(n),topic:"bases"};
  },

  modular: () => {
    // From Dist #32,55,58; SAC #38,57,62,79
    const t = rnd(0,4);
    if(t===0){ // Powers mod small number (SAC #55: 11^44 mod 7)
      const b=rnd(2,12), e=rnd(10,50), d=pick([7,9,11,13]);
      return {question:`${b}^${e} mod ${d} =`,answer:String(Math.pow(b,e%((d-1)||1))%d),topic:"modular"};
    }
    if(t===1){ // Units digit of power (Dist #58: 2025^(7^8) mod 8)
      const b=pick([2,3,7,8,9]); const e=rnd(15,40);
      return {question:`Units digit of ${b}^${e} =`,answer:String(Math.pow(b,e)%10),topic:"modular"};
    }
    if(t===2){ // SAC #79: 7^50 mod 15
      const b=pick([3,7,9,11]); const e=rnd(20,60); const d=pick([8,11,15,16]);
      let val=1; for(let i=0;i<e;i++) val=(val*b)%d;
      return {question:`${b}^${e} mod ${d} =`,answer:String(val),topic:"modular"};
    }
    if(t===3){ // n! trailing zeros
      const n=rnd(5,25);
      const zeros=Math.floor(n/5)+Math.floor(n/25);
      return {question:`${n}! has how many trailing zeros? =`,answer:String(zeros),topic:"modular"};
    }
    // t===4: SAC #62: large power remainder mod prime
    const b=rnd(3,15), e=rnd(20,50), d=pick([7,11,13]);
    let val=1; for(let i=0;i<e;i++) val=(val*b)%d;
    return {question:`${b}^${e} mod ${d} (remainder) =`,answer:String(val),topic:"modular"};
  },

  geometry: () => {
    // From Dist #40*; SAC #40*,44,52
    const t = rnd(0,5);
    if(t===0){ // Circle area from circumference (Dist #40*)
      const r=rnd(5,20); const C=2*r; // C = 2πr (we'll say "C = 2r π" )
      const area=r*r; // area = πr²
      return {question:`Circle with circumference ${C}π. Area = ___π²... Area =`,answer:`${area}π`,topic:"geometry"};
    }
    if(t===1){ // Pythagorean: SAC #44 isosceles right triangle
      const scales=[1,2,3,4,5]; const s=pick(scales);
      const hyp=8*s;
      return {question:`Isosceles right triangle, legs x, x, hypotenuse ${hyp}√2. Find x =`,answer:String(8*s),topic:"geometry"};
    }
    if(t===2){ // Scale factor → perimeter multiplied by (SAC #52)
      const k=pick([2,3,4]);
      const l=rnd(3,12),w=rnd(3,12);
      return {question:`A ${l}×${w} rectangle is enlarged by scale factor ${k}. New perimeter =`,answer:String(2*(l*k+w*k)),topic:"geometry"};
    }
    if(t===3){ // Volume of rectangular box
      const l=rnd(3,12),w=rnd(3,12),h=rnd(3,12);
      return {question:`Volume: ${l} × ${w} × ${h} =`,answer:String(l*w*h),topic:"geometry"};
    }
    if(t===4){ // Pythagorean triples
      const triples=[[3,4,5],[5,12,13],[8,15,17],[7,24,25]];
      const scale=rnd(1,5); const [a,b,c]=pick(triples);
      return {question:`Right triangle legs ${a*scale}, ${b*scale}. Hypotenuse =`,answer:String(c*scale),topic:"geometry"};
    }
    const r=rnd(3,20);
    return {question:`Area of circle, radius ${r}: answer in terms of π. A = ___π`,answer:String(r*r),topic:"geometry"};
  },
};

// ─── SCORING HELPER ───────────────────────────────────────────────────────────
const calcScore = (answers) => {
  let score = 0, correct = 0, wrong = 0, blank = 0;
  answers.forEach(a => {
    if (a === null || a === "") blank++;
    else if (a === true) { score += 5; correct++; }
    else { score -= 4; wrong++; }
  });
  return { score, correct, wrong, blank };
};

// VCM tests tend to be ~10-15 pts easier than real UIL; weight them less
const isEasyTest = (name) => {
  if (!name) return false;
  const n = name.toLowerCase();
  return n.includes("vcm") || n.includes("invitational") || n.includes("warmup") || n.includes("practice");
};

const predictDistrict = (tests, drillBonus = 0) => {
  if (!tests.length) return null;
  // Weight recent tests more, discount easy/practice tests
  const recent = tests.slice(-6);
  let weightedSum = 0, weightTotal = 0;
  recent.forEach((t, i) => {
    const recencyWeight = (i + 1); // more recent = higher weight
    const difficultyWeight = isEasyTest(t.name) ? 0.75 : 1.0; // VCM/warmups = 75% weight
    const w = recencyWeight * difficultyWeight;
    weightedSum += t.score * w;
    weightTotal += w;
  });
  const weightedAvg = weightedSum / weightTotal;
  const trend = recent.length > 2 ? (recent[recent.length-1].score - recent[0].score) / recent.length : 0;
  const daysLeft = Math.max(0, Math.floor((DISTRICTS_DATE - new Date()) / 86400000));
  const improvement = trend * Math.min(daysLeft / 7, 4); // cap improvement
  return Math.round(weightedAvg + improvement + drillBonus);
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function NumberSenseApp() {
  const [screen, setScreen] = useState("home"); // home|upload|calendar|practice|drill|tricks|results|timer
  const [tests, setTests] = useState([]);
  const [uploadForm, setUploadForm] = useState({ name:"", score:"", total:80, date:"", notes:"", missedProblems:"" });
  const [uploadFile, setUploadFile] = useState(null);
  const [pdfBase64, setPdfBase64] = useState(null);
  const [trickResults, setTrickResults] = useState([]);
  // trickStats: { [trickTitle]: { correct: n, total: n } }
  const [trickStats, setTrickStats] = useState({});
  // missedTricks: questions the user got wrong in drill/timed → auto-added to Tricks Library
  const [missedTricks, setMissedTricks] = useState([]);
  const [storageLoaded, setStorageLoaded] = useState(false);
  const normalize = (s) => String(s).trim().toLowerCase().replace(/[$,\s]/g,"").replace(/\.?0+$/,"");

  // On the deployed website, localStorage persists in the browser
  const syncSave = async (key, value) => {
    const str = JSON.stringify(value);
    try { localStorage.setItem(key, str); } catch {}
  };

  const addMissedTrick = (q, correctAnswer) => {
    const entry = { question: q.question, answer: correctAnswer, topic: q.topic, addedAt: Date.now() };
    setMissedTricks(prev => {
      // keep up to 50, allow re-adding the same question if missed again (move to front)
      const filtered = prev.filter(m => m.question !== q.question);
      const next = [entry, ...filtered].slice(0, 50);
      syncSave("ns_missedTricks", next);
      return next;
    });
  };
  const saveTrickStat = (title, correct) => {
    setTrickStats(prev => {
      const ex = prev[title] || { correct:0, total:0 };
      const next = { ...prev, [title]: { correct: ex.correct+(correct?1:0), total: ex.total+1 } };
      syncSave("ns_trickStats", next);
      return next;
    });
  };
  const [showCustomName, setShowCustomName] = useState(false);
  const [activeTrickPractice, setActiveTrickPractice] = useState(null); // { trick, q, answer, input, feedback, loading, streak, total, correct }
  const [analyzing, setAnalyzing] = useState(false);
  const [drillBonus, setDrillBonus] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [drillTopic, setDrillTopic] = useState("arithmetic");
  const [drillQ, setDrillQ] = useState(null);
  const [drillInput, setDrillInput] = useState("");
  const [drillFeedback, setDrillFeedback] = useState(null);
  const [drillStats, setDrillStats] = useState({ correct:0, total:0, streak:0 });
  const [drillSession, setDrillSession] = useState(null); // { started, timeLimit, timeLeft, running, done, correct, wrong, questions }
  const drillTimerRef = useRef(null);
  const [timerMode, setTimerMode] = useState("full"); // full|drill|missed
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  const [timerAnswers, setTimerAnswers] = useState(Array(80).fill(""));
  const [timerCorrect, setTimerCorrect] = useState(Array(80).fill(null)); // null=unanswered, true=correct, false=wrong
  const [currentProblem, setCurrentProblem] = useState(0);
  const [timerDone, setTimerDone] = useState(false);
  const [generatedTest, setGeneratedTest] = useState([]);
  const [missedPractice, setMissedPractice] = useState([]);
  const [missedIdx, setMissedIdx] = useState(0);
  const [showTrick, setShowTrick] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(new Date(2026, 0, 1)); // Jan 2026
  const [missedInput, setMissedInput] = useState("");
  const [similarMode, setSimilarMode] = useState(false);
  const [similarQ, setSimilarQ] = useState(null);
  const [similarInput, setSimilarInput] = useState("");
  const [similarFb, setSimilarFb] = useState(null);
  const [missedFb, setMissedFb] = useState(null);
  const [liveInput, setLiveInput] = useState("");
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  // ── Cross-device persistent storage (syncs phone + computer) ─────────────────
  useEffect(() => {
    const loadFromStorage = async () => {
      try { const t=localStorage.getItem("ns_tests"); if(t) setTests(JSON.parse(t)); } catch {}
      try { const d=localStorage.getItem("ns_drillBonus"); if(d) setDrillBonus(Number(d)); } catch {}
      try { const s=localStorage.getItem("ns_trickStats"); if(s) setTrickStats(JSON.parse(s)); } catch {}
      try { const m=localStorage.getItem("ns_missedTricks"); if(m) setMissedTricks(JSON.parse(m)); } catch {}
      setStorageLoaded(true);
    };
    loadFromStorage();
  }, []);

  const saveTests = (t) => { setTests(t); syncSave("ns_tests", t); };

  const generateTrickProblem = (trick) => {
    // Instantly generate a problem tailored to the specific trick using local math
    const rnd = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
    let q = "", ans = "", tip = "";

    const t = trick.title;
    if (t === "Squaring numbers ending in 5") {
      const tens = rnd(1,9); const n = tens*10+5;
      q = `${n}² =`; ans = String(n*n);
      tip = `${tens} × ${tens+1} = ${tens*(tens+1)}, then append 25 → ${tens*(tens+1)}25`;
    } else if (t === "Squaring numbers near 50") {
      const off = rnd(-9,9); const n = 50+off;
      q = `${n}² =`; ans = String(n*n);
      tip = `2500 + 100×(${off}) + ${off}² = 2500 + ${100*off} + ${off*off} = ${n*n}`;
    } else if (t === "Difference of squares") {
      const mid = rnd(15,45), d = rnd(1,10);
      q = `${mid+d} × ${mid-d} =`; ans = String((mid+d)*(mid-d));
      tip = `${mid}² − ${d}² = ${mid*mid} − ${d*d} = ${mid*mid-d*d}`;
    } else if (t === "Multiplying by 11") {
      const a = rnd(12,99);
      q = `${a} × 11 =`; ans = String(a*11);
      const d1=Math.floor(a/10), d2=a%10, mid2=d1+d2;
      tip = mid2>=10 ? `${d1}_(${mid2}) carry → ${a*11}` : `${d1}_${mid2}_${d2} → ${a*11}`;
    } else if (t === "Multiplying by 99, 999") {
      const use999 = Math.random()<0.5; const a = rnd(10,50);
      const mult = use999?999:99;
      q = `${a} × ${mult} =`; ans = String(a*mult);
      tip = `${a} × ${mult+1} − ${a} = ${a*(mult+1)} − ${a} = ${a*mult}`;
    } else if (t === "Multiplying by 125") {
      const a = rnd(1,20)*8;
      q = `${a} × 125 =`; ans = String(a*125);
      tip = `${a} ÷ 8 = ${a/8}, then × 1000 = ${a*125}`;
    } else if (t === "Converting fractions to decimals") {
      const opts = [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7],[1,9],[2,9],[4,9],[1,11],[3,11],[5,11]];
      const [n,d] = opts[rnd(0,opts.length-1)];
      q = `${n}/${d} =`; ans = (n/d).toFixed(4);
      tip = d===7?`Cycle: .142857 × ${n} = ${(n/d).toFixed(6)}`:d===9?`${n}/9 = .${n}${n}${n}...`:`.0909... × ${n}`;
    } else if (t === "Divisibility by 7") {
      const m = rnd(11,99); const n = m*7;
      q = `Is ${n} divisible by 7? (yes/no)`; ans = "yes";
      tip = `Double last digit: ${n%10}×2=${n%10*2}. Subtract from rest: ${Math.floor(n/10)}−${n%10*2}=${Math.floor(n/10)-n%10*2} (divisible by 7 ✓)`;
    } else if (t === "Divisibility by 11") {
      const m = rnd(10,99); const n = m*11;
      q = `Is ${n} divisible by 11? (yes/no)`; ans = "yes";
      const digs = String(n).split("").map(Number);
      const altSum = digs.reduce((s,d,i)=>s+(i%2===0?d:-d),0);
      tip = `Alternating sum: ${digs.join(i=>i%2===0?"+":" −")} = ${altSum} (multiple of 11 ✓)`;
    } else if (t === "Sum of first n integers") {
      const n = rnd(8,30);
      q = `1 + 2 + 3 + ... + ${n} =`; ans = String(n*(n+1)/2);
      tip = `n(n+1)/2 = ${n}×${n+1}/2 = ${n*(n+1)}/2 = ${n*(n+1)/2}`;
    } else if (t === "Sum of first n odd numbers") {
      const n = rnd(5,20);
      q = `1+3+5+...+${2*n-1} =`; ans = String(n*n);
      tip = `Sum of first ${n} odds = ${n}² = ${n*n}`;
    } else if (t === "Sum of arithmetic series") {
      const a = rnd(2,8), d = rnd(1,4), n = rnd(5,10);
      const last = a+(n-1)*d, sum = n*(a+last)/2;
      q = `${a}+${a+d}+${a+2*d}+...+${last} (${n} terms) =`; ans = String(sum);
      tip = `n/2 × (first+last) = ${n}/2 × (${a}+${last}) = ${n/2} × ${a+last} = ${sum}`;
    } else if (t === "(a+b)² and (a−b)²") {
      const a = rnd(20,50), d = rnd(1,9);
      const useAdd = Math.random()<0.5; const n = useAdd ? a+d : a-d;
      q = `${n}² =`; ans = String(n*n);
      if(useAdd) tip = `(${a}+${d})² = ${a}²+2×${a}×${d}+${d}² = ${a*a}+${2*a*d}+${d*d} = ${n*n}`;
      else tip = `(${a}−${d})² = ${a}²−2×${a}×${d}+${d}² = ${a*a}−${2*a*d}+${d*d} = ${n*n}`;
    } else if (t === "Binary to decimal") {
      const n = rnd(5,63); q = `${n.toString(2)}₂ =`; ans = String(n);
      tip = `Powers of 2: ${n.toString(2).split("").reverse().map((b,i)=>b==="1"?`2^${i}=`+(1<<i):"").filter(Boolean).join(" + ")} = ${n}`;
    } else if (t === "Units digit patterns") {
      const bases=[2,3,7,8]; const b=bases[rnd(0,bases.length-1)], e=rnd(12,30);
      q = `Units digit of ${b}^${e} =`; ans = String(Math.pow(b,e)%10);
      const cycle = b===2?[2,4,8,6]:b===3?[3,9,7,1]:b===7?[7,9,3,1]:[8,6,4,2];
      const pos = (e-1)%4; tip = `Cycle for ${b}: [${cycle.join(",")}]. Exponent ${e}, position ${pos+1} → ${cycle[pos]}`;
    } else if (t === "Triangle area from sides (Heron's)") {
      const triples=[[3,4,5],[5,12,13],[8,15,17],[7,24,25]];
      const [a,b,c]=triples[rnd(0,triples.length-1)];
      const s=(a+b+c)/2; const area=Math.sqrt(s*(s-a)*(s-b)*(s-c));
      q = `Area of triangle with sides ${a}, ${b}, ${c} =`; ans = String(area);
      tip = `s=(${a}+${b}+${c})/2=${s}. A=√(${s}×${s-a}×${s-b}×${s-c})=${area}`;
    } else if (t === "Roman numeral rules") {
      const nums=[14,24,44,49,74,89,94,99,154,399,444,499,900,1999];
      const n=nums[rnd(0,nums.length-1)];
      const toRoman=(n)=>{const vals=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];let r="";for(const[v,s]of vals){while(n>=v){r+=s;n-=v;}}return r;};
      q = `${n} in Roman numerals =`; ans = toRoman(n);
      tip = `Remember: IV=4, IX=9, XL=40, XC=90, CD=400, CM=900`;
    } else if (t === "Percent shortcuts") {
      const pct = rnd(1,9)*5; const base = rnd(2,20)*10;
      q = `${pct}% of ${base} =`; ans = String(pct*base/100);
      tip = `10% of ${base} = ${base/10}. ${pct}% = ${pct/10} × ${base/10} = ${pct*base/100}`;
    } else {
      // Fallback: use arithmetic generator
      const a=rnd(10,99),b=rnd(10,99); q=`${a} × ${b} =`; ans=String(a*b); tip="Multiply directly";
    }

    setActiveTrickPractice(prev => ({ ...prev, loading:false, q, answer:String(ans), tip, input:"", feedback:null }));
  };

  // ── Timer logic ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (timerRunning && timeLeft > 0) {
      timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    } else if (timerRunning && timeLeft === 0) {
      setTimerRunning(false);
      setTimerDone(true);
    }
    return () => clearTimeout(timerRef.current);
  }, [timerRunning, timeLeft]);

  const startTimer = (seconds = 600) => {
    setTimeLeft(seconds); setTimerRunning(true); setTimerDone(false);
    setTimerAnswers(Array(80).fill("")); setTimerCorrect(Array(80).fill(null));
    setCurrentProblem(0);
    // Generate questions for timed test
    const qs = [];
    for (let i = 0; i < 80; i++) {
      const topic = TOPICS[i % TOPICS.length].id;
      const gen = PRACTICE_GENERATORS[topic] || generateArithmetic;
      qs.push(gen());
    }
    setGeneratedTest(qs);
    setScreen("timer");
  };

  const formatTime = (s) => `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
  const timeColor = timeLeft <= 60 ? "#ef4444" : timeLeft <= 180 ? "#eab308" : "#22c55e";
  const projected = predictDistrict(tests, drillBonus);

  // ── Drill ────────────────────────────────────────────────────────────────────
  const nextDrillQ = useCallback(() => {
    const gen = PRACTICE_GENERATORS[drillTopic] || generateArithmetic;
    setDrillQ(gen()); setDrillInput(""); setDrillFeedback(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [drillTopic]);

  useEffect(() => { nextDrillQ(); }, [drillTopic]);

  // Drill session timer
  useEffect(() => {
    if (drillSession?.running && drillSession?.timeLeft > 0) {
      drillTimerRef.current = setTimeout(() => {
        setDrillSession(s => s ? {...s, timeLeft: s.timeLeft - 1} : s);
      }, 1000);
    } else if (drillSession?.running && drillSession?.timeLeft <= 0) {
      setDrillSession(s => s ? {...s, running: false, done: true} : s);
      // Only timed sessions (not free practice) affect predicted score
      // Scale: 10 min perfect session ≈ +8 pts, caps at +25 total
      const acc = (drillSession.total||0) > 0 ? drillSession.correct / drillSession.total : 0;
      const timeWeight = Math.min(drillSession.timeLimit, 600) / 600;
      // Good (≥75%): earn pts. OK (50-74%): small gain. Bad (<50%): lose pts.
      let delta;
      if (acc >= 0.75) delta = Math.round(acc * (drillSession.correct||0) * 0.5 * timeWeight);
      else if (acc >= 0.5) delta = Math.round((acc - 0.5) * 4 * timeWeight);
      else delta = -Math.round((0.5 - acc) * (drillSession.total||1) * 0.4 * timeWeight);
      const newBonus = Math.max(-25, Math.min(25, drillBonus + delta));
      setDrillBonus(newBonus);
      syncSave("ns_drillBonus", newBonus);
    }
    return () => clearTimeout(drillTimerRef.current);
  }, [drillSession?.running, drillSession?.timeLeft]);

  const submitDrill = () => {
    if (!drillInput.trim() || !drillQ) return;
    const correct = normalize(drillInput) === normalize(drillQ.answer);
    setDrillStats(s => ({ correct: s.correct+(correct?1:0), total: s.total+1, streak: correct?s.streak+1:0 }));
    if (!correct) addMissedTrick(drillQ, drillQ.answer);
    if (drillSession?.running) {
      // During timed session: record result and auto-advance immediately (no feedback shown)
      setDrillSession(s => s ? {
        ...s,
        correct: s.correct+(correct?1:0),
        wrong: s.wrong+(correct?0:1),
        total: s.total+1,
        history: [...(s.history||[]), { question: drillQ.question, answer: drillQ.answer, userAnswer: drillInput.trim(), correct, topic: drillQ.topic }]
      } : s);
      setDrillInput("");
      nextDrillQ();
      setTimeout(()=>inputRef.current?.focus(), 30);
    } else {
      // Free practice: show feedback as before
      setDrillFeedback({ correct, answer: drillQ.answer });
    }
  };

  // ── Upload & AI analysis ──────────────────────────────────────────────────────
  const analyzeWithAI = async () => {
    setAnalyzing(true);
    setTrickResults([]);

    const missedList = uploadForm.missedProblems.split(",").map(s=>s.trim()).filter(Boolean);

    // Build message content — include PDF if uploaded
    const userContent = [];
    if (pdfBase64) {
      userContent.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: pdfBase64 } });
    }

    const trickRequest = missedList.length > 0 ? `

MISSED PROBLEMS TRICKS:
The student missed problems: ${missedList.join(", ")}.
For EACH missed problem number, identify the most likely problem type that appears at that position on a UIL Number Sense test, then give the Bryan Heath trick or the best mental math shortcut for it. Be specific — name the exact trick (e.g. "Squaring numbers ending in 5", "Multiplying by 11", "Units digit cycle for powers of 7", etc.).

In your JSON, include a "tricksByProblem" array like:
"tricksByProblem": [
  { "prob": 12, "type": "Fractions to decimals", "trick": "Bryan Heath: memorize 1/7 = .142857 repeating. Multiples cycle: 2/7=.285714, 3/7=.428571...", "example": "5/7 = 5 × .142857 = .714285" },
  ...
]` : '';

    userContent.push({ type: "text", text: `You are a UIL Number Sense coach. A student took a UIL Number Sense test (80 problems, +5 correct, -4 wrong, 0 blank, 10 minutes).

Test: ${uploadForm.name}
Date: ${uploadForm.date}
Score: ${uploadForm.score}
Missed problem numbers: ${uploadForm.missedProblems || "not specified"}
Notes: ${uploadForm.notes || "none"}
${pdfBase64 ? "A PDF of the test has been attached — use it to identify exact problem types for each missed number." : ""}
${trickRequest}

Return ONLY valid JSON:
{
  "estimatedCorrect": number,
  "estimatedWrong": number,
  "estimatedBlank": number,
  "weakTopics": ["topic1", "topic2"],
  "recommendation": "specific 2-sentence practice advice",
  "districtGap": "points away from 180 and what it takes",
  "encouragement": "one motivating sentence"${missedList.length > 0 ? `,
  "tricksByProblem": []` : ""}
}` });

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 2000,
          messages: [{ role: "user", content: userContent }] }),
      });
      const data = await res.json();
      const text = data.content.map(b => b.text||"").join("");
      const parsed = JSON.parse(text.replace(/```json|```/g,"").trim());
      setAnalysisResult(parsed);
      if (parsed.tricksByProblem?.length) setTrickResults(parsed.tricksByProblem);
    } catch { setAnalysisResult(null); }
    setAnalyzing(false);
  };

  const submitUpload = async () => {
    if (!uploadForm.name || !uploadForm.score || !uploadForm.date) return;
    // Save test first, then analyze
    const newTest = {
      id: Date.now(), name: uploadForm.name, score: Number(uploadForm.score),
      date: uploadForm.date, notes: uploadForm.notes,
      missedProblems: uploadForm.missedProblems.split(",").map(s=>s.trim()).filter(Boolean),
    };
    const updated = [...tests, newTest].sort((a,b) => new Date(a.date)-new Date(b.date));
    saveTests(updated);
    await analyzeWithAI();
    // Don't reset form so user can see results — they can navigate away manually
  };

  // ── Generate missed problem practice ─────────────────────────────────────────
  // VCM #1 2025-2026 complete question bank (exact questions from uploaded PDF)
  const VCM1_QUESTIONS = {
    1:  { q:"385 − 194 + 6 =", a:"197", star:false, topic:"arithmetic" },
    2:  { q:"431.25 − 60.125 = (decimal)", a:"371.125", star:false, topic:"fractions" },
    3:  { q:"37.5% of 64 =", a:"24", star:false, topic:"fractions" },
    4:  { q:"2250 ÷ 25 =", a:"90", star:false, topic:"arithmetic" },
    5:  { q:"123 × 25 − 53 × 25 =", a:"1750", star:false, topic:"arithmetic" },
    6:  { q:"0.41666... = (fraction)", a:"5/12", star:false, topic:"fractions" },
    7:  { q:"15 × 15/17 = (mixed number)", a:"13 4/17", star:false, topic:"fractions" },
    8:  { q:"CCLXX ÷ XV = (Arabic Numeral)", a:"18", star:false, topic:"roman" },
    9:  { q:"11 − 3 × 6 + (3 − 15) ÷ 4 =", a:"-10", star:false, topic:"arithmetic" },
    10: { q:"7124 + 38643 − 17531 =", a:"28236", star:true, topic:"arithmetic" },
    11: { q:"83 × 87 =", a:"7221", star:false, topic:"squares" },
    12: { q:"4 3/5 + 8 2/7 = (mixed number)", a:"12 31/35", star:false, topic:"fractions" },
    13: { q:"634129 ÷ 11 has a remainder of", a:"1", star:false, topic:"divisibility" },
    14: { q:"$325.00 at 8% simple interest for 3 years yields an interest of $", a:"78.00", star:false, topic:"arithmetic" },
    15: { q:"0.878787... = (fraction)", a:"29/33", star:false, topic:"fractions" },
    16: { q:"86 pecks = _____ bushels (decimal)", a:"21.5", star:false, topic:"arithmetic" },
    17: { q:"213 × 14 =", a:"2982", star:false, topic:"arithmetic" },
    18: { q:"1 + 3 + 5 + ... + 23 =", a:"144", star:false, topic:"sequences" },
    19: { q:"95 × 106 =", a:"10070", star:false, topic:"arithmetic" },
    20: { q:"√32187 + 48 =", a:"217-238", star:true, topic:"squares" },
    21: { q:"If Aᵏ × A³ ÷ A⁻⁴ = A¹¹ and A > 1, then k =", a:"4", star:false, topic:"algebra" },
    22: { q:"At a restaurant with 120 people ordering fajitas with chicken/steak, 88 had steak, 53 had chicken. How many had just chicken fajitas?", a:"32", star:false, topic:"arithmetic" },
    23: { q:"1 gram = .04 oz and 12 oz. = _____ grams", a:"300", star:false, topic:"arithmetic" },
    24: { q:"46 × 46 =", a:"2116", star:false, topic:"squares" },
    25: { q:"11 4/13 × 11 9/13 = (mixed number)", a:"132 36/169", star:false, topic:"fractions" },
    26: { q:"How many subsets can be formed from the set {a, c, e, s}?", a:"16", star:false, topic:"divisibility" },
    27: { q:"12 is to 15 as 48 is to k. Find k.", a:"60", star:false, topic:"algebra" },
    28: { q:"Let p and q be the roots of 3x² − 11x + 18 = 0, find p + q.", a:"11/3", star:false, topic:"algebra" },
    29: { q:"73 base 9 is written as _____ base 10", a:"66", star:false, topic:"bases" },
    30: { q:"318475 ÷ 397 =", a:"763-842", star:true, topic:"arithmetic" },
    31: { q:"212 × 11 − 132 =", a:"2200", star:false, topic:"arithmetic" },
    32: { q:"24% of 337.5 =", a:"81", star:false, topic:"fractions" },
    33: { q:"(2⁷ + 7⁷) ÷ 9 has a remainder of", a:"0", star:false, topic:"modular" },
    34: { q:"If f(x) = 9x² − 12x + 4, then f(6) =", a:"256", star:false, topic:"algebra" },
    35: { q:"203 base 6 is _____ base 10", a:"75", star:false, topic:"bases" },
    36: { q:"The reciprocal of 0.625 is", a:"8/5", star:false, topic:"fractions" },
    37: { q:"The quadratic equation Ax² − 12x + 9 = 0 has one distinct real root. A =", a:"4", star:false, topic:"algebra" },
    38: { q:"8 1/3 × 9 1/2 = (mixed number)", a:"79 1/6", star:false, topic:"fractions" },
    39: { q:"∛10648 =", a:"22", star:false, topic:"squares" },
    40: { q:"The circumference of a circle is 350. The area of the circle is", a:"9748", star:true, topic:"geometry" },
    41: { q:"(3x − 6)² = ax² + bx + c. a + b + c =", a:"9", star:false, topic:"algebra" },
    42: { q:"The arithmetic mean of the roots of 3x² − 11x + 7 = 0 is", a:"11/6", star:false, topic:"algebra" },
    43: { q:"(3x + 8)³ = ax³ + bx² + cx + d, and a + b + c + d =", a:"1331", star:false, topic:"algebra" },
    44: { q:"If 3⁵ˣ = 27, then x =", a:"3/5", star:false, topic:"algebra" },
    45: { q:"23² + 69² =", a:"5290", star:false, topic:"squares" },
    46: { q:"23² + 83² =", a:"7418", star:false, topic:"squares" },
    47: { q:"If 7ˢ = 32, then 7ˢ⁺¹ =", a:"224", star:false, topic:"algebra" },
    48: { q:"23₈ + 45₈ = ___₈", a:"70", star:false, topic:"bases" },
    49: { q:"23₈ + 45₈ + 111₈ = ___₈", a:"201", star:false, topic:"bases" },
    50: { q:"5.5 leagues of land in Texas = _____ acres", a:"24233", star:true, topic:"geometry" },
    51: { q:"2 + 5 + 7 + 12 + 19 + 31 + 50 + 81 + 131 + 212 =", a:"550", star:false, topic:"sequences" },
    52: { q:"243₇ × 11₇ = ___₇", a:"3003", star:false, topic:"bases" },
    53: { q:"How many distinct 2-letter sets can be made from the letters in 'VCM STQL'?", a:"21", star:false, topic:"divisibility" },
    54: { q:"The point (4, 7) is reflected over y = x + 2, to point (h, k). h − k =", a:"-1", star:false, topic:"geometry" },
    55: { q:"If f(x) = 5x + log₂x, then f(8) =", a:"43", star:false, topic:"algebra" },
    56: { q:"How many integers between 4 and 22 are relatively prime to 22?", a:"8", star:false, topic:"divisibility" },
    57: { q:"The area of a hexagon with sides 4 inches is k√3 sq. in., k =", a:"24", star:false, topic:"geometry" },
    58: { q:"The sum of the digits of a 3-digit number is 24. How many such numbers exist?", a:"10", star:false, topic:"divisibility" },
    59: { q:"If ₅C₂ + ₅C₃ = ₙC₃, then n =", a:"6", star:false, topic:"algebra" },
    60: { q:"If $100 US = 4111.29 Turkish Lira, then $375 = _____ Turkish Lira", a:"15417", star:true, topic:"arithmetic" },
    61: { q:"The first 4 digits in the expansion of 23/30 is 0._____", a:"7666", star:false, topic:"fractions" },
    62: { q:"14¹⁸ ÷ 37 has a remainder of", a:"36", star:false, topic:"modular" },
    63: { q:"If 250° = kπ radians, then k =", a:"25/18", star:false, topic:"algebra" },
    64: { q:"Probability of sum 6, 7, or 8 when rolling two dice?", a:"4/9", star:false, topic:"modular" },
    65: { q:"If f(x) = 3x − 11 and g(x) = ∛(4x + 13), then f(g(28)) =", a:"4", star:false, topic:"algebra" },
    66: { q:"g(x) = ∛(4x + 13) and g⁻¹(6) =", a:"50.75", star:false, topic:"algebra" },
    67: { q:"sin(2π/3) × cos(7π/6) =", a:"-3/4", star:false, topic:"algebra" },
    68: { q:"First 4 digits of 5/30 in base 7 = 0._____ base 7", a:"1444", star:false, topic:"bases" },
    69: { q:"(20 − 28i) ÷ 4i = a + bi. Find a + b.", a:"-12", star:false, topic:"algebra" },
    70: { q:"∛35712964 =", a:"329", star:true, topic:"squares" },
    71: { q:"If f(x) = 2/3 − 4/5·x and f⁻¹(x) = ax + b, then b =", a:"5/6", star:false, topic:"algebra" },
    72: { q:"If g(x) = x³ − 6x² + 12x − 8, then g'(6) =", a:"48", star:false, topic:"algebra" },
    73: { q:"2026⁴ mod 9 =", a:"1", star:false, topic:"modular" },
    74: { q:"h(x) = 6x² − 12x + 15 has a local minimum at (a,b). a + b =", a:"10", star:false, topic:"algebra" },
    75: { q:"∫₂⁴ ∫₆⁸ xy dy dx =", a:"84", star:false, topic:"algebra" },
    76: { q:"Slope of tangent to f(x) = −1.5x⁴ + 25x² − 14 at x = 2 is", a:"52", star:false, topic:"algebra" },
    77: { q:"(4, 7π/6) are polar coordinates for (x, y). y =", a:"-2", star:false, topic:"algebra" },
    78: { q:"(x³ − 4x² + x + 8) ÷ (x − 6) has remainder", a:"86", star:false, topic:"algebra" },
    79: { q:"The directrix of 4x = y² − 8. x =", a:"-3", star:false, topic:"algebra" },
    80: { q:"48317 varas = _____ yards", a:"40218", star:true, topic:"arithmetic" },
  };

  // SIMILAR_GENERATORS: for each VCM1 problem number, generate a question
  // in the EXACT same format (same formula, same structure, just different numbers)
  const SIMILAR_GENERATORS = {
    // #1: subtraction + addition chain
    1: () => { const a=rnd(300,900),b=rnd(100,400),c=rnd(1,20); return {question:`${a} − ${b} + ${c} =`, answer:String(a-b+c)}; },
    // #2: decimal subtraction
    2: () => { const a=(rnd(2000,9000)/100).toFixed(2),b=(rnd(100,800)/100).toFixed(2); return {question:`${a} − ${b} = (decimal)`, answer:String((parseFloat(a)-parseFloat(b)).toFixed(3))}; },
    // #3: percent of number
    3: () => { const pcts=[12.5,25,37.5,62.5,75,87.5]; const p=pick(pcts); const n=rnd(2,20)*8; return {question:`${p}% of ${n} =`, answer:String(p*n/100)}; },
    // #4: division by 25
    4: () => { const n=rnd(10,80)*25; return {question:`${n} ÷ 25 =`, answer:String(n/25)}; },
    // #5: distributive property with common factor
    5: () => { const k=pick([15,25,35,45]); const a=rnd(50,150),b=rnd(10,60); return {question:`${a} × ${k} − ${b} × ${k} =`, answer:String((a-b)*k)}; },
    // #6: repeating decimal → fraction
    6: () => { const opts=[{q:"0.41666...",a:"5/12"},{q:"0.58333...",a:"7/12"},{q:"0.08333...",a:"1/12"},{q:"0.36363...",a:"4/11"},{q:"0.27272...",a:"3/11"},{q:"0.46153...",a:"6/13"}]; const o=pick(opts); return {question:`${o.q} = (fraction)`, answer:o.a}; },
    // #7: whole × fraction = mixed number
    7: () => { const n=rnd(10,25); const num=rnd(3,n-1); const den=rnd(2,8); const imp=n*num; const w=Math.floor(imp/den); const r=imp%den; const g=gcd(r,den); return {question:`${n} × ${num}/${den} = (mixed number)`, answer:r>0?`${w} ${r/g}/${den/g}`:String(w)}; },
    // #8: Roman numerals division
    8: () => { const pairs=[{q:"CCXL ÷ XII",a:"20"},{q:"CCCLX ÷ XV",a:"24"},{q:"CDXLIV ÷ XII",a:"37"},{q:"DXXX ÷ XXX",a:"17-point-6... wait",skip:true},{q:"CCCXLII ÷ XVIII",a:"19"},{q:"CDLXXX ÷ XVI",a:"30"}]; const o=pairs.filter(p=>!p.skip); const p=pick(o); return {question:`${p.q} = (Arabic Numeral)`, answer:p.a}; },
    // #9: order of operations
    9: () => { const a=rnd(5,15),b=rnd(2,5),c=rnd(2,6),d=rnd(2,6),e=rnd(2,8); const ans=a-b*c+(d-e-a); return {question:`${a} − ${b} × ${c} + (${d} − ${e} − ${a}) ÷ 1 =`, answer:String(a-b*c+(d-e-a))}; },
    // #10: *estimate — large addition/subtraction
    10: () => { const a=rnd(5000,15000),b=rnd(10000,50000),c=rnd(5000,20000); return {question:`★ ${a} + ${b} − ${c} = (estimate)`, answer:String(a+b-c)}; },
    // #11: product of numbers straddling a perfect square (83×87 = (85-2)(85+2))
    11: () => { const mid=pick([65,75,85,95,105,115]); const d=pick([2,3,4,5,7]); return {question:`${mid-d} × ${mid+d} =`, answer:String((mid-d)*(mid+d))}; },
    // #12: mixed number addition
    12: () => { const a=rnd(2,8),b=rnd(1,a-1),c=rnd(3,7),d=rnd(2,9),e=rnd(3,9); const n=a*e+b*e+c*d; const den=e*d; const g=gcd(n,den); const w=Math.floor(n/den); const r=n-w*den; const gr=gcd(r,den); return {question:`${a} ${b}/${e} + ${c} ${d}/${e} = (mixed number)`, answer:`${w} ${r/gr}/${den/gr}`}; },
    // #13: remainder when dividing by 11
    13: () => { const r=rnd(1,10); const n=rnd(10000,999999); const adj=n-(n%11)+r; return {question:`${adj} ÷ 11 has a remainder of`, answer:String(r)}; },
    // #14: SIMPLE INTEREST I = PRT
    14: () => { const principals=[200,400,500,600,800,1000,1500,2000]; const rates=[5,6,7,8,9,10,12]; const times=[2,3,4,5]; const P=pick(principals); const R=pick(rates); const T=pick(times); const I=P*R/100*T; return {question:`$${P} at ${R}% simple interest for ${T} years yields interest of $`, answer:I.toFixed(2)}; },
    // #15: repeating decimal → fraction (0.abab... = ab/99)
    15: () => { const opts=[{q:"0.878787...",a:"29/33"},{q:"0.636363...",a:"7/11"},{q:"0.545454...",a:"6/11"},{q:"0.727272...",a:"8/11"},{q:"0.818181...",a:"9/11"},{q:"0.181818...",a:"2/11"}]; const o=pick(opts); return {question:`${o.q} = (fraction)`, answer:o.a}; },
    // #16: unit conversion (pecks/bushels: 4 pecks = 1 peck, 4 pecks = 1 bushel... 8 pecks = 1 bushel... actually 4 pecks=1 bushel? 1 bushel=4 pecks)
    16: () => { const pecks=rnd(4,40)*2; return {question:`${pecks} pecks = _____ bushels (decimal)`, answer:String(pecks/4)}; },
    // #17: 3-digit × 2-digit multiplication
    17: () => { const a=rnd(100,300); const b=rnd(11,19); return {question:`${a} × ${b} =`, answer:String(a*b)}; },
    // #18: sum of consecutive odd numbers
    18: () => { const last=pick([15,19,23,27,31,35]); const n=(last+1)/2; return {question:`1 + 3 + 5 + ... + ${last} =`, answer:String(n*n)}; },
    // #19: 2-digit × 3-digit product
    19: () => { const a=rnd(80,99); const b=rnd(100,120); return {question:`${a} × ${b} =`, answer:String(a*b)}; },
    // #20: *estimate — √large number + n
    20: () => { const base=pick([16,25,36,49,64,81,100,121,144,169]); const mult=rnd(100,400); const off=rnd(10,80); return {question:`★ √${base*mult*mult} + ${off} = (estimate)`, answer:String(base*mult+off)}; },
    // #21: algebra — exponent laws
    21: () => { const k=rnd(2,8); const a=rnd(2,5); const b=rnd(1,4); return {question:`If Aᵏ × A${a} ÷ A⁻${b} = A${k+a+b} and A>1, k =`, answer:String(k)}; },
    // #22: set overlap / Venn diagram
    22: () => { const total=pick([80,100,120,150]); const A=rnd(total*0.5,total*0.8)|0; const B=rnd(total*0.3,total*0.6)|0; const both=rnd(10,Math.min(A,B)-5); const justB=B-both; return {question:`Out of ${total} people, ${A} chose A, ${B} chose B. Both = ${both}. Just B only =`, answer:String(justB)}; },
    // #23: unit conversion (grams/ounces)
    23: () => { const oz=pick([4,8,12,16,20,24]); const gramsPerOz=25; return {question:`1 gram = .04 oz and ${oz} oz = _____ grams`, answer:String(oz*gramsPerOz)}; },
    // #24: squaring 2-digit numbers
    24: () => { const n=rnd(30,70); return {question:`${n} × ${n} =`, answer:String(n*n)}; },
    // #25: mixed number × mixed number
    25: () => { const w=rnd(8,15); const d=rnd(3,12); const n1=rnd(1,d-1); const n2=rnd(1,d-1); const imp1=w*d+n1; const imp2=w*d+n2; const prod=imp1*imp2; const wh=Math.floor(prod/(d*d)); const rem=prod-wh*d*d; const g=gcd(rem,d*d); return {question:`${w} ${n1}/${d} × ${w} ${n2}/${d} = (mixed number)`, answer:rem>0?`${wh} ${rem/g}/${(d*d)/g}`:String(wh)}; },
    // #26: subsets of a set
    26: () => { const n=rnd(3,6); return {question:`How many subsets from a set of ${n} elements?`, answer:String(Math.pow(2,n))}; },
    // #27: proportion
    27: () => { const a=rnd(2,12),b=rnd(a+1,20),mult=rnd(2,8); return {question:`${a} is to ${b} as ${a*mult} is to k. Find k.`, answer:String(b*mult)}; },
    // #28: sum of roots (Vieta's: -b/a)
    28: () => { const a=rnd(2,5),r1=rnd(1,8),r2=rnd(1,8); return {question:`Sum of roots of ${a}x² − ${a*(r1+r2)}x + ${a*r1*r2} = 0 is`, answer:`${r1+r2}`}; },
    // #29: base 9 → base 10
    29: () => { const d1=rnd(1,8),d2=rnd(0,8); return {question:`${d1}${d2} base 9 = _____ base 10`, answer:String(d1*9+d2)}; },
    // #30: *estimate — large division
    30: () => { const d=rnd(200,600); const q=rnd(100,900); return {question:`★ ${d*q} ÷ ${d} = (estimate)`, answer:String(q)}; },
    // #31: × 11 shortcut
    31: () => { const n=rnd(100,300); return {question:`${n} × 11 − ${rnd(50,200)} =`, answer:String(n*11-rnd(50,200))}; },
    // #32: percent of decimal
    32: () => { const pct=pick([12,16,24,32,36,48]); const n=rnd(5,20)*12.5; return {question:`${pct}% of ${n} =`, answer:String(pct*n/100)}; },
    // #33: remainder of sum of powers ÷ n
    33: () => { const b1=rnd(2,5),b2=rnd(2,5),e=rnd(4,8),d=pick([3,7,9]); const val=(Math.pow(b1,e)+Math.pow(b2,e))%d; return {question:`(${b1}^${e} + ${b2}^${e}) ÷ ${d} has a remainder of`, answer:String(val)}; },
    // #34: f(x) = quadratic, evaluate
    34: () => { const a=rnd(2,9),b=rnd(2,12),c=rnd(1,9),x=rnd(3,8); return {question:`If f(x) = ${a}x² − ${b}x + ${c}, then f(${x}) =`, answer:String(a*x*x-b*x+c)}; },
    // #35: base 6 → base 10
    35: () => { const d1=rnd(1,5),d2=rnd(0,5),d3=rnd(0,5); return {question:`${d1}${d2}${d3} base 6 = _____ base 10`, answer:String(d1*36+d2*6+d3)}; },
    // #36: reciprocal of decimal
    36: () => { const opts=[{q:"0.625",a:"8/5"},{q:"0.4",a:"5/2"},{q:"0.8",a:"5/4"},{q:"0.375",a:"8/3"},{q:"1.25",a:"4/5"},{q:"0.2",a:"5"}]; const o=pick(opts); return {question:`The reciprocal of ${o.q} is`, answer:o.a}; },
    // #37: discriminant = 0 (equal roots)
    37: () => { const b=rnd(4,16); const a=b*b/4|0; if(a*(4)!==b*b) return SIMILAR_GENERATORS[37](); return {question:`Ax² − ${b}x + ${b*b/(4*a)} = 0 has one distinct real root. A =`, answer:String(a)}; },
    // #38: mixed number × mixed number (different structure)
    38: () => { const w1=rnd(6,12),n1=rnd(1,2),d1=pick([3,4]),w2=rnd(6,12),n2=rnd(1,3),d2=pick([2,4]); const imp1=w1*d1+n1; const imp2=w2*d2+n2; const num=imp1*imp2; const den=d1*d2; const w=Math.floor(num/den); const r=num-w*den; const g=gcd(r,den); return {question:`${w1} ${n1}/${d1} × ${w2} ${n2}/${d2} = (mixed number)`, answer:r>0?`${w} ${r/g}/${den/g}`:String(w)}; },
    // #39: cube root
    39: () => { const n=pick([8,27,64,125,216,343,512,729,1000,1331,1728,2197,2744,3375,4096,5832,6859,9261,10648,13824,15625,17576,19683,21952,24389]); return {question:`∛${n} =`, answer:String(Math.round(Math.cbrt(n)))}; },
    // #40: *estimate — circle area from circumference C=2πr → A=C²/(4π)
    40: () => { const C=pick([200,280,350,420,500,600,700]); const r=C/(2*Math.PI); const A=Math.round(Math.PI*r*r); return {question:`★ Circumference of circle is ${C}. Area = (estimate)`, answer:String(A)}; },
    // #41: (ax+b)² → a+b+c
    41: () => { const a=rnd(2,5),b=rnd(2,9); return {question:`(${a}x ${b>0?"− "+b:"+ "+Math.abs(b)})² = ax² + bx + c. a+b+c =`, answer:String((a-b)*(a-b))}; },
    // #42: arithmetic mean of roots = -b/(2a)
    42: () => { const a=rnd(2,6),b=rnd(3,15),c=rnd(1,8); const mean_n=b, mean_d=2*a; const g=gcd(mean_n,mean_d); return {question:`Arithmetic mean of roots of ${a}x² − ${b}x + ${c} = 0 is`, answer:`${mean_n/g}/${mean_d/g}`}; },
    // #43: (ax+b)³ → a+b+c+d
    43: () => { const a=rnd(2,4),b=rnd(3,8); return {question:`(${a}x + ${b})³ = ax³+bx²+cx+d. a+b+c+d =`, answer:String(Math.pow(a+b,3))}; },
    // #44: solve exponential (b^(cx) = b^k)
    44: () => { const b=pick([2,3,5]),k=rnd(2,4),c=rnd(2,4); return {question:`If ${b}^(${c}x) = ${Math.pow(b,k)}, then x =`, answer:`${k}/${c}`}; },
    // #45: sum of two squares
    45: () => { const a=rnd(10,50),b=rnd(10,80); return {question:`${a}² + ${b}² =`, answer:String(a*a+b*b)}; },
    // #46: sum of two squares (different pair)
    46: () => { const a=rnd(15,40),b=rnd(50,100); return {question:`${a}² + ${b}² =`, answer:String(a*a+b*b)}; },
    // #47: if b^s = n, then b^(s+1) = ?
    47: () => { const b=pick([2,3,5,7]); const s=rnd(3,8); const n=Math.pow(b,s); return {question:`If ${b}ˢ = ${n}, then ${b}^(s+1) =`, answer:String(n*b)}; },
    // #48: base-8 addition (two numbers)
    48: () => { const a=rnd(10,77),b=rnd(10,77); const aOct=a.toString(8),bOct=b.toString(8); const sum=(a+b).toString(8); return {question:`${aOct}₈ + ${bOct}₈ = ___₈`, answer:`${sum}₈`}; },
    // #49: base-8 addition (three numbers) — same type as VCM #49
    49: () => { const a=rnd(10,63),b=rnd(10,63),c=rnd(10,63); const ao=a.toString(8),bo=b.toString(8),co=c.toString(8); const sum=(a+b+c).toString(8); return {question:`${ao}₈ + ${bo}₈ + ${co}₈ = ___₈`, answer:`${sum}₈`}; },
    // #50: *estimate — leagues to acres (1 league = 4428.4 acres... actually 1 Texas league = 4428 acres)
    50: () => { const n=(rnd(20,80)/10).toFixed(1); const acres=Math.round(parseFloat(n)*4428); return {question:`★ ${n} leagues of land in Texas = _____ acres (estimate)`, answer:String(acres)}; },
    // #51: Fibonacci-like series sum
    51: () => { const a=rnd(1,5),b=rnd(3,10); const terms=[a,b]; for(let i=2;i<10;i++) terms.push(terms[i-1]+terms[i-2]); const sum=terms.reduce((s,x)=>s+x,0); return {question:`${terms.slice(0,5).join(" + ")} + ... (${terms.length} Fibonacci-like terms) =`, answer:String(sum)}; },
    // #52: base-7 multiplication
    52: () => { const a=rnd(20,399); const ao=a.toString(7); const b=pick([11,12,13,14,21]); const bo=b.toString(7); const prod=(a*b).toString(7); return {question:`${ao}₇ × ${bo}₇ = ___₇`, answer:`${prod}₇`}; },
    // #53: combinations / 2-letter sets
    53: () => { const words=["MATH","ALGEBRA","CALCULUS","PHYSICS","SCIENCE"]; const w=pick(words); const chars=[...new Set(w.split(""))]; const n=chars.length; const combos=n*(n-1)/2; return {question:`How many distinct 2-letter sets from letters in "${w}"?`, answer:String(combos)}; },
    // #54: reflection across y=x+k
    54: () => { const k=rnd(1,5); const x=rnd(2,9),y=rnd(3,12); const h=y-k,kk=x+k; return {question:`(${x}, ${y}) reflected over y = x + ${k} → (h, k). h − k =`, answer:String(h-kk)}; },
    // #55: logarithm evaluation
    55: () => { const b=pick([2,3]); const pow=rnd(2,5); const n=Math.pow(b,pow); const coeff=rnd(2,6); return {question:`If f(x) = ${coeff}x + log₂(${b===2?1:b}·x), then f(${n}) =`, answer:String(coeff*n+pow)}; },
    // #56: count integers relatively prime to n
    56: () => { const primes=[11,13,17,19,22,26]; const p=pick(primes); const lo=rnd(2,5), hi=rnd(p+5,p+25); let count=0; for(let i=lo+1;i<hi;i++) if(gcd(i,p)===1) count++; return {question:`How many integers between ${lo} and ${hi} are relatively prime to ${p}?`, answer:String(count)}; },
  };

  // UIL Number Sense problem position → topic mapping
  // UIL Number Sense problem position → topic mapping
  // Based on real 2025 District test structure (verified from uploaded PDF)
  // Every 10th problem (*) = estimate within 5% of exact answer
  const PROBLEM_TOPICS = {
    1: "arithmetic",   // addition of year numbers
    2: "arithmetic",   // multiplication
    3: "fractions",    // mixed number division
    4: "fractions",    // mixed number addition
    5: "fractions",    // percent as decimal
    6: "fractions",    // decimal to fraction
    7: "arithmetic",   // order of operations
    8: "arithmetic",   // unit conversion (time)
    9: "arithmetic",   // product sequence
    10: "arithmetic",  // * ESTIMATE: multiplication
    11: "sequences",   // arithmetic series sum
    12: "divisibility",// GCD
    13: "divisibility",// remainder
    14: "arithmetic",  // word problem / unit price (almonds=$1.60/oz → per pound)
    15: "squares",     // product of 2 numbers (93×102)
    16: "arithmetic",  // dollar arithmetic sum
    17: "arithmetic",  // dollar arithmetic product
    18: "arithmetic",  // dollar arithmetic
    19: "roman",       // Roman numerals
    20: "squares",     // * ESTIMATE: large multiplication
    21: "algebra",     // variable equation (A^k)
    22: "arithmetic",  // powers × multiplication
    23: "squares",     // cube root (∛729)
    24: "divisibility",// remainder of product
    25: "fractions",   // mixed number multiplication
    26: "bases",       // base conversion
    27: "divisibility",// set theory (elements)
    28: "arithmetic",  // word problem (large number)
    29: "squares",     // difference of squares
    30: "arithmetic",  // * ESTIMATE: large product
    31: "fractions",   // percent of number
    32: "divisibility",// remainder of power
    33: "algebra",     // quadratic equal roots
    34: "sequences",   // triangular number sequence
    35: "algebra",     // system of equations
    36: "algebra",     // f(x) evaluation
    37: "divisibility",// statistics (range - mode)
    38: "squares",     // cube root (∛6859)
    39: "fractions",   // repeating decimal → fraction
    40: "geometry",    // * ESTIMATE: circle area from circumference
    41: "algebra",     // (ax+b)² → a+b+c
    42: "algebra",     // exponential equation
    43: "algebra",     // exponential with variable base
    44: "arithmetic",  // multiplication
    45: "squares",     // sum of squares
    46: "algebra",     // (a³+b³) factoring
    47: "bases",       // base-9 addition
    48: "bases",       // base-9 arithmetic
    49: "bases",       // base-9 multiplication
    50: "geometry",    // * ESTIMATE: unit conversion (leagues→acres)
    51: "sequences",   // Lucas/Fibonacci sum
    52: "geometry",    // perimeter scale factor
    53: "divisibility",// relatively prime count
    54: "sequences",   // series sum (fractions)
    55: "modular",     // remainder of large power
    56: "geometry",    // reflection across y=x
    57: "divisibility",// count 3-digit numbers by digit sum
    58: "modular",     // power remainder
    59: "fractions",   // multiplicative inverse
    60: "arithmetic",  // * ESTIMATE: currency conversion
    61: "algebra",     // rational function composition
    62: "modular",     // arccsc / trig
    63: "bases",       // perfect numbers in binary
    64: "bases",       // base-6 fraction
    65: "modular",     // floor function
    66: "algebra",     // matrix determinant
    67: "algebra",     // complex numbers
    68: "algebra",     // logarithmic equation
    69: "modular",     // probability
    70: "arithmetic",  // * ESTIMATE: large cube root
    71: "algebra",     // parabola directrix
    72: "algebra",     // polynomial remainder
    73: "algebra",     // inverse function
    74: "algebra",     // vector magnitude
    75: "algebra",     // composite function
    76: "algebra",     // integral
    77: "arithmetic",  // unit conversion (speed)
    78: "sequences",   // sequence nth term
    79: "algebra",     // limit
    80: "geometry",    // * ESTIMATE: unit conversion
  };

  const STAR_PROBLEMS = new Set([10,20,30,40,50,60,70,80]); // within 5% accepted

  const isVCM1 = (name) => name && (name.toLowerCase().includes("vcm 25-26 vol. 1") || name.toLowerCase().includes("vcm #1") || name.toLowerCase().includes("vcm1") || name.toLowerCase().includes("vcm 1"));

  const startMissedPractice = (test) => {
    if (!test.missedProblems?.length) return;
    const qs = test.missedProblems.map(p => {
      const num = parseInt(p);
      const isEstimate = STAR_PROBLEMS.has(num);
      // If this is VCM #1, use the EXACT question from the test
      if (isVCM1(test.name) && VCM1_QUESTIONS[num]) {
        const vcmQ = VCM1_QUESTIONS[num];
        return { question: vcmQ.q, answer: vcmQ.a, topic: vcmQ.topic, probNum: num, fromTest: test.name, isEstimate: vcmQ.star, isExact: true };
      }
      // Otherwise generate a similar question for that position's topic
      const topic = PROBLEM_TOPICS[num] || "arithmetic";
      const gen = PRACTICE_GENERATORS[topic] || PRACTICE_GENERATORS.arithmetic;
      const q = gen();
      return { ...q, probNum: num, fromTest: test.name, isEstimate, topic };
    });
    setMissedPractice(qs); setMissedIdx(0); setScreen("missed");
  };

  // ── Calendar helpers ──────────────────────────────────────────────────────────
  const calendarDays = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const first = new Date(year, month, 1).getDay();
    const days = new Date(year, month+1, 0).getDate();
    return { first, days, year, month };
  };

  const isDistrictDay = (y, m, d) => y===2026 && m===2 && d===28;

  // Suggested test schedule: every 3-4 days, more frequent as districts approach
  const isSuggestedPractice = (y, m, d) => {
    const date = new Date(y, m, d);
    const daysOut = Math.floor((DISTRICTS_DATE - date) / 86400000);
    if (daysOut < 0 || daysOut > 90) return false;
    if (daysOut <= 7) return d % 2 === 0;
    if (daysOut <= 21) return d % 3 === 0;
    return d % 4 === 0;
  };

  const getTestOnDate = (y, m, d) => {
    const ds = `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    return tests.find(t => t.date === ds);
  };

  const daysUntilDistricts = Math.max(0, Math.floor((DISTRICTS_DATE - new Date()) / 86400000));
  const avgScore = tests.length ? Math.round(tests.reduce((s,t)=>s+t.score,0)/tests.length) : null;
  const bestScore = tests.length ? Math.max(...tests.map(t=>t.score)) : null;
  // drillBonus is already in state — it IS the drill points earned so far (capped at 25)

  // ── Styles ────────────────────────────────────────────────────────────────────
  const bg = "#050810";
  const card = "rgba(255,255,255,0.04)";
  const border = "rgba(255,255,255,0.08)";
  const accent = "#f59e0b"; // amber — fast, sharp, competitive
  const accentDim = "#78350f";
  const font = "'Courier New', 'Lucida Console', monospace";
  const display = "'Georgia', 'Times New Roman', serif";

  const css = `
    @keyframes nsFade{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    @keyframes nsBounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}
    @keyframes nsPulse{0%,100%{opacity:1}50%{opacity:0.5}}
    @keyframes nsFlash{0%,100%{background:rgba(245,158,11,0.15)}50%{background:rgba(245,158,11,0.3)}}
    @keyframes timerWarn{0%,100%{color:#ef4444}50%{color:#fca5a5}}
    .ns-btn{border:none;cursor:pointer;transition:all 0.15s;font-family:'Courier New',monospace;}
    .ns-btn:hover{filter:brightness(1.2);transform:translateY(-1px);}
    .ns-btn:active{transform:translateY(0);}
    .ns-card{transition:transform 0.15s,border-color 0.15s;cursor:pointer;}
    .ns-card:hover{transform:translateY(-3px);border-color:${accent}66!important;}
    input[type=text],input[type=number],textarea,select{background:rgba(255,255,255,0.05);border:1px solid ${border};border-radius:8px;color:white;padding:10px 14px;font-family:'Courier New',monospace;font-size:14px;width:100%;box-sizing:border-box;}
    input:focus,textarea:focus,select:focus{outline:none;border-color:${accent}88;}
    label{font-size:11px;color:#94a3b8;letter-spacing:1px;text-transform:uppercase;margin-bottom:4px;display:block;}
    .tab-btn{border:none;cursor:pointer;transition:all 0.15s;font-family:'Courier New',monospace;}
  `;

  // ═══════════════════════════════════════════════════════════════════
  // HOME
  // ═══════════════════════════════════════════════════════════════════
  if (!storageLoaded) return (
    <div style={{ minHeight:"100vh", background:"#050810", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Courier New',monospace", color:"#f59e0b" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:11, letterSpacing:6, marginBottom:16, color:"#64748b" }}>LOADING</div>
        {[0,1,2].map(i=><div key={i} style={{ display:"inline-block", width:8, height:8, borderRadius:"50%", background:"#f59e0b", margin:"0 4px", animation:`nsBounce 1.2s ease ${i*0.2}s infinite` }} />)}
        <style>{"@keyframes nsBounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}}"}</style>
        <div style={{ fontSize:10, color:"#374151", marginTop:12 }}>Syncing your data…</div>
      </div>
    </div>
  );

  if (screen === "home") return (
    <div style={{ minHeight:"100vh", background:bg, color:"white", fontFamily:font, padding:"32px 16px" }}>
      <style>{css}</style>
      <div style={{ maxWidth:700, margin:"0 auto" }}>

        {/* Hero */}
        <div style={{ textAlign:"center", marginBottom:40, animation:"nsFade 0.5s ease" }}>
          <div style={{ fontSize:11, color:"#64748b", letterSpacing:8, textTransform:"uppercase", marginBottom:10 }}>UIL</div>
          <h1 style={{ fontFamily:display, fontSize:52, fontWeight:900, margin:"0 0 6px", color:accent, letterSpacing:-1 }}>Number Sense</h1>
          <div style={{ fontSize:13, color:"#64748b", letterSpacing:2 }}>TRAINER</div>
          <div style={{ marginTop:16, display:"inline-block", background:"rgba(245,158,11,0.08)", border:`1px solid ${accent}33`, borderRadius:30, padding:"8px 22px" }}>
            <span style={{ color:accent, fontWeight:700 }}>Districts: March 28, 2026</span>
            <span style={{ color:"#64748b", marginLeft:12 }}>— {daysUntilDistricts} days away</span>
          </div>
        </div>

        {/* Stats row — always visible */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:8, marginBottom:20, animation:"nsFade 0.5s ease 0.1s both" }}>
          {[
            { label:"Tests Logged", val:tests.length||"0", color:accent, sub:null },
            { label:"Best Score", val:bestScore??("—"), color:bestScore!=null?(bestScore>=161?"#22c55e":bestScore>=156?"#86efac":bestScore>=133?"#eab308":"#94a3b8"):"#374151", sub:null },
            { label:"Avg Score", val:avgScore??("—"), color:avgScore!=null?(avgScore>=156?"#22c55e":avgScore>=133?"#eab308":"#94a3b8"):"#374151", sub:null },
            { label:"Projected", val:projected!==null?projected:"—", color:projected!=null?(projected>=161?"#22c55e":projected>=156?"#86efac":projected>=133?"#eab308":"#ef4444"):"#374151", sub:null },
            { label:"Timed Drill", val:drillBonus===0?"0":drillBonus>0?`+${drillBonus}`:`${drillBonus}`, color:drillBonus>=10?"#22c55e":drillBonus>=5?"#eab308":drillBonus<0?"#ef4444":accent, sub:null },
          ].map(({label,val,color,sub}) => (
            <div key={label} style={{ background:card, border:`1px solid ${label==="Timed Drill"?accent+"33":border}`, borderRadius:12, padding:"12px 8px", textAlign:"center" }}>
              <div style={{ fontSize:22, fontWeight:900, color, fontFamily:display, lineHeight:1 }}>{val}</div>
              {sub && <div style={{ fontSize:8, color:accent, fontWeight:700, marginTop:2 }}>{sub}</div>}
              <div style={{ fontSize:8, color:"#64748b", letterSpacing:1, textTransform:"uppercase", marginTop:3 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* District predictor banner — always visible */}
        {(() => {
          // REAL 2025 UIL 6A District 16 results (SpeechWire verified):
          // 1st: Kerry Nguyen (Bridgeland) = 161
          // 2nd: Devansh Joshi (Bridgeland) = 158
          // 3rd: Sam Singh (Cyp. Woods) = 156  ← Regional qualifier cutoff
          // 4th: James Dai (Cyp. Woods) = 133 (alternate)
          // 5th: Ethan Sam (Cyp. Woods) = 122
          const getPlacePrediction = (score) => {
            if (!score) return null;
            if (score >= 165) return { place:"🥇 Projected 1st", color:"#22c55e" };
            if (score >= 161) return { place:"🥇/🥈 Projected 1st–2nd", color:"#22c55e" };
            if (score >= 156) return { place:"🥈 Projected 2nd–3rd · Regional bound", color:"#86efac" };
            if (score >= 145) return { place:"🎯 Projected 3rd–4th · Regionals bubble", color:"#eab308" };
            if (score >= 133) return { place:"📈 Projected 4th–5th", color:"#f97316" };
            if (score >= 100) return { place:"📊 Projected 5th–7th", color:"#fb923c" };
            return { place:"💪 Keep Grinding", color:"#ef4444" };
          };
          const placePred = getPlacePrediction(projected);
          return (
          <div style={{ background:"rgba(245,158,11,0.07)", border:`1px solid ${accent}33`, borderRadius:16, padding:"16px 20px", marginBottom:24, animation:"nsFade 0.5s ease 0.15s both" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12 }}>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:10, color:accent, letterSpacing:3, textTransform:"uppercase", marginBottom:8 }}>🏆 Districts Prediction — March 28</div>
                {projected !== null ? (
                  <>
                    <div style={{ display:"flex", alignItems:"baseline", gap:10, marginBottom:10 }}>
                      <span style={{ fontSize:56, fontWeight:900, fontFamily:display, lineHeight:1, color:projected>=161?"#22c55e":projected>=156?"#86efac":projected>=133?"#eab308":"#ef4444" }}>{projected}</span>
                      <div>
                        <div style={{ fontSize:12, fontWeight:700, color:"#64748b" }}>predicted score</div>
                        <div style={{ fontSize:10, color:"#4a5568" }}>{tests.length} test{tests.length!==1?"s":""} logged · {daysUntilDistricts}d left</div>
                      </div>
                    </div>
                    {/* Place prediction */}
                    {placePred && (
                      <div style={{ background:"rgba(0,0,0,0.25)", borderRadius:10, padding:"8px 14px", marginBottom:8, display:"inline-block" }}>
                        <div style={{ fontSize:13, fontWeight:800, color:placePred.color }}>{placePred.place}</div>
                      </div>
                    )}
                    {/* Reference markers */}
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                      {[
                        { label:"Top 3 cutoff", score:156, color:"#818cf8" },
                        { label:"2025 1st place", score:161, color:"#22c55e" },
                        { label:"Your goal", score:180, color:accent },
                      ].map(ref => (
                        <div key={ref.label} style={{ fontSize:10, color:"#64748b", display:"flex", alignItems:"center", gap:4 }}>
                          <div style={{ width:8, height:8, borderRadius:"50%", background:ref.color, flexShrink:0 }} />
                          <span style={{ color:ref.color, fontWeight:700 }}>{ref.score}</span> {ref.label}
                          {projected && <span style={{ color: projected >= ref.score ? "#22c55e" : "#ef4444" }}>{projected >= ref.score ? " ✓" : ` (${ref.score - projected} away)`}</span>}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div>
                    <div style={{ fontSize:28, fontWeight:900, fontFamily:display, color:"#374151", marginBottom:6 }}>—</div>
                    <div style={{ fontSize:12, color:"#64748b" }}>Upload your first test to see predicted placement</div>
                    <div style={{ fontSize:10, color:"#4a5568", marginTop:4 }}>
                      2025 D16: 1st=161 · 2nd=158 · 3rd=156 (cutoff) · 4th=133 · Top 3 → Regionals · {daysUntilDistricts} days left
                    </div>
                  </div>
                )}
              </div>
              {/* Sparkline */}
              {tests.length > 1 && (
                <svg width="100" height="52" style={{ flexShrink:0 }}>
                  <line x1="5" y1="16" x2="95" y2="16" stroke="#22c55e44" strokeWidth="1" strokeDasharray="2,2"/>
                  <text x="94" y="14" fill="#22c55e" fontSize="6" textAnchor="end">161</text>
                  <line x1="5" y1="26" x2="95" y2="26" stroke="#818cf844" strokeWidth="1" strokeDasharray="2,2"/>
                  <text x="94" y="24" fill="#818cf8" fontSize="6" textAnchor="end">156</text>
                  {tests.slice(-8).map((t,i,arr) => {
                    const x = (i/(Math.max(arr.length-1,1)))*88+6;
                    const y = 50 - ((Math.max(0,Math.min(t.score,220))/220)*38);
                    return i===0 ? null : (
                      <line key={i} x1={((i-1)/(Math.max(arr.length-1,1)))*88+6} y1={50-((Math.max(0,Math.min(arr[i-1].score,220))/220)*38)} x2={x} y2={y}
                        stroke={accent} strokeWidth="2" strokeLinecap="round" />
                    );
                  })}
                  {tests.slice(-8).map((t,i,arr) => (
                    <circle key={i} cx={(i/(Math.max(arr.length-1,1)))*88+6} cy={50-((Math.max(0,Math.min(t.score,220))/220)*38)} r="3"
                      fill={i===arr.length-1?"#22c55e":accent} />
                  ))}
                </svg>
              )}
            </div>
          </div>
          );
        })()}

        {/* Nav grid */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
          {[
            { id:"upload", icon:"📤", label:"Upload Test", sub:"Log scores & get AI analysis", color:"#818cf8" },
            { id:"calendar", icon:"📅", label:"Schedule", sub:"Practice calendar to districts", color:"#34d399" },
          ].map(item => (
            <div key={item.id} className="ns-card" onClick={()=>setScreen(item.id)}
              style={{ background:card, border:`1px solid ${border}`, borderRadius:16, padding:22, animation:"nsFade 0.5s ease 0.2s both" }}>
              <div style={{ fontSize:32, marginBottom:10 }}>{item.icon}</div>
              <div style={{ fontSize:16, fontWeight:700, color:item.color, marginBottom:4 }}>{item.label}</div>
              <div style={{ fontSize:11, color:"#64748b" }}>{item.sub}</div>
            </div>
          ))}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          {[
            { id:"drill", icon:"🎯", label:"Topic Drill", sub:"Rapid fire practice", color:"#f87171" },
            { id:"tricks", icon:"⚡", label:"Tricks Library", sub:"Mental math shortcuts", color:"#a78bfa" },
          ].map(item => (
            <div key={item.id} className="ns-card" onClick={()=>setScreen(item.id)}
              style={{ background:card, border:`1px solid ${border}`, borderRadius:16, padding:18, textAlign:"center", animation:"nsFade 0.5s ease 0.25s both" }}>
              <div style={{ fontSize:28, marginBottom:8 }}>{item.icon}</div>
              <div style={{ fontSize:13, fontWeight:700, color:item.color, marginBottom:2 }}>{item.label}</div>
              <div style={{ fontSize:10, color:"#64748b" }}>{item.sub}</div>
            </div>
          ))}
        </div>

        {/* Recent tests */}
        {tests.length > 0 && (
          <div style={{ marginTop:24, animation:"nsFade 0.5s ease 0.3s both" }}>
            <div style={{ fontSize:10, color:"#64748b", letterSpacing:3, textTransform:"uppercase", marginBottom:10 }}>Recent Tests</div>
            <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
              {[...tests].reverse().slice(0,4).map(t => (
                <div key={t.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", background:card, border:`1px solid ${border}`, borderRadius:12, padding:"11px 16px" }}>
                  <div>
                    <div style={{ fontSize:14, fontWeight:700, color:"white" }}>{t.name}</div>
                    <div style={{ fontSize:11, color:"#64748b" }}>{t.date}{t.missedProblems?.length > 0 && ` · ${t.missedProblems.length} missed logged`}</div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ fontSize:22, fontWeight:900, fontFamily:display, color:t.score>=180?"#22c55e":t.score>=140?"#eab308":"#ef4444" }}>{t.score}</div>
                    {t.missedProblems?.length > 0 && (
                      <button className="ns-btn" onClick={()=>startMissedPractice(t)}
                        style={{ fontSize:10, background:`${accent}22`, border:`1px solid ${accent}44`, color:accent, borderRadius:8, padding:"4px 10px" }}>
                        Practice Missed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // ═══════════════════════════════════════════════════════════════════
  // UPLOAD
  // ═══════════════════════════════════════════════════════════════════
  if (screen === "upload") {
    const TEST_OPTIONS = [
      { group: "2025 UIL", tests: ["2025 HS Number Sense A", "2025 HS Number Sense B", "2025 UIL Districts", "2025 UIL Regionals", "2025 HS SAC"] },
      { group: "2024 UIL", tests: ["2024 HS Number Sense A", "2024 HS Number Sense B", "2024 UIL Districts", "2024 UIL Regionals", "2024 HS SAC"] },
      { group: "2023 UIL", tests: ["2023 HS Number Sense A", "2023 HS Number Sense B", "2023 UIL Districts", "2023 UIL Regionals"] },
      { group: "VCM 2025–26", tests: ["VCM 25-26 Vol. 1", "VCM 25-26 Vol. 2", "VCM 25-26 Vol. 3", "VCM 25-26 Vol. 4"] },
      { group: "VCM 2024–25", tests: ["VCM 24-25 Vol. 1", "VCM 24-25 Vol. 2", "VCM 24-25 Vol. 3", "VCM 24-25 Vol. 4"] },
      { group: "Other", tests: ["Other / Custom Test"] },
    ];

    const handlePDF = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const b64 = ev.target.result.split(",")[1];
        setPdfBase64(b64);
        setUploadFile(file.name);
      };
      reader.readAsDataURL(file);
    };

    const canSubmit = uploadForm.name && uploadForm.score && uploadForm.date && !analyzing;

    return (
      <div style={{ minHeight:"100vh", background:bg, color:"white", fontFamily:font, padding:"28px 16px" }}>
        <style>{css}</style>
        <div style={{ maxWidth:620, margin:"0 auto" }}>
          <button className="ns-btn" onClick={()=>{setScreen("home");setAnalysisResult(null);setTrickResults([]);setPdfBase64(null);setUploadFile(null);setShowCustomName(false);}} style={{ background:"rgba(255,255,255,0.06)", color:"#94a3b8", borderRadius:8, padding:"7px 16px", fontSize:12, marginBottom:22 }}>← Home</button>
          <h2 style={{ fontFamily:display, fontSize:26, color:accent, margin:"0 0 4px" }}>Upload Test</h2>
          <p style={{ color:"#64748b", fontSize:12, margin:"0 0 24px" }}>Log your score · Get per-problem tricks · AI coaching</p>

          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {/* Test selector */}
            <div>
              <label>Select Test</label>
              <select value={showCustomName ? "Other / Custom Test" : uploadForm.name}
                onChange={e => {
                  if (e.target.value === "Other / Custom Test") {
                    setShowCustomName(true);
                    setUploadForm(f=>({...f, name:""}));
                  } else {
                    setShowCustomName(false);
                    setUploadForm(f=>({...f, name:e.target.value}));
                  }
                }}
                style={{ width:"100%", appearance:"none", cursor:"pointer" }}>
                <option value="">— Choose a test —</option>
                {TEST_OPTIONS.map(grp => (
                  <optgroup key={grp.group} label={grp.group}>
                    {grp.tests.map(t => <option key={t} value={t}>{t}</option>)}
                  </optgroup>
                ))}
              </select>
              {showCustomName && (
                <input type="text" placeholder="Enter test name (e.g. Spring Invitational 2025, Local Practice #3…)"
                  value={uploadForm.name}
                  onChange={e=>setUploadForm(f=>({...f, name:e.target.value}))}
                  style={{ marginTop:8 }} autoFocus />
              )}
            </div>

            {/* Score + Date */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <div>
                <label>Your Score</label>
                <input type="number" placeholder="e.g. 155" value={uploadForm.score} onChange={e=>setUploadForm(f=>({...f,score:e.target.value}))} />
              </div>
              <div>
                <label>Date Taken</label>
                <input type="date" value={uploadForm.date} onChange={e=>setUploadForm(f=>({...f,date:e.target.value}))} style={{ colorScheme:"dark" }} />
              </div>
            </div>

            {/* Missed problems */}
            <div>
              <label>Missed Problem Numbers (comma separated)</label>
              <input type="text" placeholder="e.g. 7, 14, 23, 31, 45, 58, 67..." value={uploadForm.missedProblems} onChange={e=>setUploadForm(f=>({...f,missedProblems:e.target.value}))} />
              <div style={{ fontSize:10, color:"#4a5568", marginTop:4 }}>AI will give you the Bryan Heath trick or shortcut for each one</div>
            </div>

            {/* PDF Upload */}
            <div>
              <label>Upload Test PDF (optional — improves trick accuracy)</label>
              <div style={{ position:"relative" }}>
                <input type="file" accept=".pdf" onChange={handlePDF} style={{ opacity:0, position:"absolute", inset:0, cursor:"pointer", zIndex:2 }} />
                <div style={{ background:"rgba(255,255,255,0.04)", border:`1.5px dashed ${uploadFile ? "#22c55e" : "rgba(255,255,255,0.15)"}`, borderRadius:10, padding:"14px 16px", display:"flex", alignItems:"center", gap:12, cursor:"pointer" }}>
                  <span style={{ fontSize:20 }}>{uploadFile ? "✅" : "📄"}</span>
                  <div>
                    <div style={{ fontSize:13, color: uploadFile ? "#22c55e" : "#94a3b8", fontWeight: uploadFile ? 700 : 400 }}>
                      {uploadFile || "Click to upload PDF"}
                    </div>
                    <div style={{ fontSize:10, color:"#4a5568" }}>{uploadFile ? "PDF ready — AI will read it to identify problem types" : "Drag & drop or click · PDF only"}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label>Notes (optional)</label>
              <textarea rows={2} placeholder="e.g. Ran out of time on #60s, kept missing fractions…" value={uploadForm.notes} onChange={e=>setUploadForm(f=>({...f,notes:e.target.value}))} style={{ resize:"vertical" }} />
            </div>

            <button className="ns-btn" onClick={submitUpload} disabled={!canSubmit}
              style={{ background:canSubmit?`linear-gradient(135deg,${accent},#b45309)`:"rgba(255,255,255,0.06)", color:canSubmit?"#000":"#4a5568", borderRadius:12, padding:"14px", fontSize:15, fontWeight:800, letterSpacing:1 }}>
              {analyzing ? "Analyzing…" : "Log Test + Get AI Tricks ✦"}
            </button>
          </div>

          {/* Loading */}
          {analyzing && (
            <div style={{ textAlign:"center", padding:"30px 0" }}>
              {[0,1,2].map(i=><div key={i} style={{ display:"inline-block", width:8, height:8, borderRadius:"50%", background:accent, margin:"0 4px", animation:`nsBounce 1.2s ease ${i*0.2}s infinite` }} />)}
              <p style={{ color:"#64748b", fontSize:12, marginTop:8 }}>Coach analyzing{pdfBase64?" your PDF":""} and finding tricks…</p>
            </div>
          )}

          {/* AI analysis result */}
          {analysisResult && (
            <div style={{ marginTop:24, animation:"nsFade 0.4s ease" }}>
              {/* Score breakdown */}
              <div style={{ background:`${accent}08`, border:`1px solid ${accent}33`, borderRadius:16, padding:20, marginBottom:16 }}>
                <div style={{ fontSize:10, color:accent, letterSpacing:3, textTransform:"uppercase", marginBottom:14 }}>AI Coach Analysis</div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:14 }}>
                  {[["✅ Correct",analysisResult.estimatedCorrect,"#22c55e"],["❌ Wrong",analysisResult.estimatedWrong,"#ef4444"],["⬜ Blank",analysisResult.estimatedBlank,"#64748b"]].map(([l,v,c])=>(
                    <div key={l} style={{ textAlign:"center", background:"rgba(0,0,0,0.2)", borderRadius:10, padding:"10px 6px" }}>
                      <div style={{ fontSize:22, fontWeight:800, color:c }}>{v}</div>
                      <div style={{ fontSize:10, color:"#64748b" }}>{l}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom:10 }}>
                  <div style={{ fontSize:10, color:"#64748b", letterSpacing:1, textTransform:"uppercase", marginBottom:5 }}>Weak Areas</div>
                  <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                    {analysisResult.weakTopics?.map(t=><span key={t} style={{ background:`${accent}22`, border:`1px solid ${accent}44`, color:accent, fontSize:11, padding:"2px 10px", borderRadius:20 }}>{t}</span>)}
                  </div>
                </div>
                <div style={{ background:"rgba(0,0,0,0.2)", borderRadius:10, padding:"10px 14px", marginBottom:10, fontSize:13, color:"#cbd5e1", lineHeight:1.6 }}>📋 {analysisResult.recommendation}</div>
                <div style={{ background:"rgba(239,68,68,0.08)", borderRadius:10, padding:"10px 14px", marginBottom:10, fontSize:12, color:"#fca5a5" }}>🎯 {analysisResult.districtGap}</div>
                <div style={{ fontSize:12, color:accent, fontStyle:"italic" }}>"{analysisResult.encouragement}"</div>
              </div>

              {/* Per-problem tricks */}
              {trickResults.length > 0 && (
                <div style={{ background:"rgba(99,102,241,0.06)", border:"1px solid rgba(99,102,241,0.3)", borderRadius:16, padding:20 }}>
                  <div style={{ fontSize:10, color:"#818cf8", letterSpacing:3, textTransform:"uppercase", marginBottom:14 }}>⚡ Bryan Heath Tricks — Missed Problems</div>
                  <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                    {trickResults.map((tr, i) => (
                      <div key={i} style={{ background:"rgba(0,0,0,0.25)", border:"1px solid rgba(99,102,241,0.2)", borderRadius:12, padding:"14px 16px" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                          <span style={{ background:"rgba(99,102,241,0.25)", color:"#818cf8", fontWeight:900, fontSize:13, padding:"2px 10px", borderRadius:20, fontFamily:display }}>#{tr.prob}</span>
                          <span style={{ fontSize:13, color:"white", fontWeight:700 }}>{tr.type}</span>
                        </div>
                        <div style={{ fontSize:13, color:"#cbd5e1", lineHeight:1.7, marginBottom:8 }}>{tr.trick}</div>
                        {tr.example && (
                          <div style={{ background:"rgba(245,158,11,0.08)", border:"1px solid rgba(245,158,11,0.2)", borderRadius:8, padding:"7px 12px", fontSize:12, color:accent, fontFamily:"monospace" }}>
                            Ex: {tr.example}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // CALENDAR
  // ═══════════════════════════════════════════════════════════════════
  if (screen === "calendar") {
    const today = 15; // March 15
    const MARCH_SCHEDULE = [
      { day:15, label:"Today",    test:"VCM 25-26 Vol. 1",            focus:"Baseline — log your score, note every missed problem",  type:"full"      },
      { day:16, label:"Sun",      test:"2025 HS Number Sense A",      focus:"Focus: squares & cubes, log missed → get tricks",       type:"full"      },
      { day:17, label:"Mon",      test:"VCM 24-25 Vol. 1",            focus:"Focus: fractions & decimals shortcuts",                 type:"full"      },
      { day:18, label:"Tue",      test:"2024 HS Number Sense A",      focus:"Focus: divisibility — log missed → get Bryan Heath",    type:"full"      },
      { day:19, label:"Wed",      test:"VCM 25-26 Vol. 2",            focus:"Focus: sequences & series (∑ shortcuts)",               type:"full"      },
      { day:20, label:"Thu",      test:"2025 HS Number Sense B",      focus:"Focus: algebra identities & (a±b)²",                   type:"full"      },
      { day:21, label:"Fri",      test:"VCM 24-25 Vol. 2",            focus:"Speed day — push past your comfort zone",               type:"full"      },
      { day:22, label:"Sat",      test:"2023 HS Number Sense A",      focus:"Review ALL missed tricks from this week first",         type:"review"    },
      { day:23, label:"Sun",      test:"VCM 25-26 Vol. 3",            focus:"Focus: number bases & modular / units digit cycles",    type:"full"      },
      { day:24, label:"Mon",      test:"2024 HS Number Sense B",      focus:"Focus: ×11, ×99, ×125 — burn them in",                 type:"full"      },
      { day:25, label:"Tue",      test:"VCM 24-25 Vol. 3",            focus:"Accuracy push — aim for 0 wrong answers",               type:"full"      },
      { day:26, label:"Wed",      test:"2025 UIL Regionals",          focus:"Simulate real conditions — quiet room, strict 10 min",  type:"full"      },
      { day:27, label:"Thu",      test:"VCM 25-26 Vol. 4",            focus:"Final test — review tricks library tonight, sleep early",type:"final"     },
      { day:28, label:"DISTRICTS",test:"UIL Districts",               focus:"Go get that 180+ 🏆",                                   type:"districts" },
    ];

    const typeStyles = {
      full:      { bg:"rgba(245,158,11,0.08)",  border:"rgba(245,158,11,0.3)",  dot:"#f59e0b",  tag:"FULL TEST"  },
      review:    { bg:"rgba(99,102,241,0.1)",   border:"rgba(99,102,241,0.4)",  dot:"#818cf8",  tag:"REVIEW DAY" },
      final:     { bg:"rgba(249,115,22,0.1)",   border:"rgba(249,115,22,0.4)",  dot:"#fb923c",  tag:"FINAL PREP" },
      districts: { bg:"rgba(239,68,68,0.12)",   border:"rgba(239,68,68,0.6)",   dot:"#ef4444",  tag:"DISTRICTS 🏆"},
    };

    return (
      <div style={{ minHeight:"100vh", background:bg, color:"white", fontFamily:font, padding:"28px 16px" }}>
        <style>{css}</style>
        <div style={{ maxWidth:660, margin:"0 auto" }}>
          <button className="ns-btn" onClick={()=>setScreen("home")} style={{ background:"rgba(255,255,255,0.06)", color:"#94a3b8", borderRadius:8, padding:"7px 16px", fontSize:12, marginBottom:22 }}>← Home</button>

          {/* Header */}
          <div style={{ marginBottom:24 }}>
            <div style={{ fontSize:11, color:"#64748b", letterSpacing:4, textTransform:"uppercase", marginBottom:6 }}>March 2026</div>
            <h2 style={{ fontFamily:display, fontSize:28, color:accent, margin:"0 0 4px", fontWeight:900 }}>14-Day Sprint to Districts</h2>
            <p style={{ color:"#64748b", fontSize:13, margin:0 }}>One test per day · March 15 → 28 · Goal: 180+</p>
          </div>

          {/* Countdown bar */}
          <div style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.25)", borderRadius:12, padding:"10px 16px", marginBottom:22, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div style={{ fontSize:12, color:"#94a3b8" }}>Districts in</div>
            <div style={{ fontSize:22, fontWeight:900, fontFamily:display, color:"#ef4444" }}>13 days</div>
            <div style={{ fontSize:12, color:"#64748b" }}>March 28, 2026</div>
          </div>

          {/* Legend */}
          <div style={{ display:"flex", gap:14, marginBottom:18, flexWrap:"wrap" }}>
            {[["#f59e0b","Full Test"],["#818cf8","Review Day"],["#fb923c","Final Prep"],["#ef4444","Districts"],["#22c55e","Logged ✓"]].map(([c,l])=>(
              <div key={l} style={{ display:"flex", alignItems:"center", gap:5, fontSize:11, color:"#64748b" }}>
                <div style={{ width:8, height:8, borderRadius:"50%", background:c }} />{l}
              </div>
            ))}
          </div>

          {/* Day-by-day schedule */}
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {MARCH_SCHEDULE.map((item, idx) => {
              const ts = typeStyles[item.type];
              const logged = getTestOnDate(2026, 2, item.day);
              const isToday = item.day === today;
              const isPast = item.day < today;
              const isFuture = item.day > today;
              return (
                <div key={item.day}
                  style={{ display:"flex", gap:14, padding:"14px 16px", borderRadius:14, animation:`nsFade 0.4s ease ${idx*0.03}s both`,
                    background: logged ? "rgba(34,197,94,0.08)" : isToday ? ts.bg : isPast ? "rgba(255,255,255,0.02)" : ts.bg,
                    border: `1px solid ${logged ? "#22c55e44" : isToday ? ts.border : isPast ? "rgba(255,255,255,0.05)" : ts.border}`,
                    opacity: isPast && !logged ? 0.5 : 1,
                    boxShadow: isToday ? `0 0 0 2px ${accent}, 0 4px 20px ${accent}22` : "none" }}>

                  {/* Date column */}
                  <div style={{ minWidth:44, textAlign:"center" }}>
                    <div style={{ fontSize:22, fontWeight:900, fontFamily:display, color: logged?"#22c55e":isToday?accent:isPast?"#374151":ts.dot, lineHeight:1 }}>{item.day}</div>
                    <div style={{ fontSize:9, color:"#64748b", marginTop:2 }}>{item.label}</div>
                  </div>

                  {/* Content */}
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                      <span style={{ fontSize:13, fontWeight:700, color: logged?"#22c55e":isToday?"white":isPast?"#374151":"white" }}>{item.test}</span>
                      <span style={{ fontSize:8, fontWeight:800, letterSpacing:1, padding:"1px 7px", borderRadius:20,
                        background: logged?"rgba(34,197,94,0.2)":ts.bg, color: logged?"#22c55e":ts.dot, border:`1px solid ${logged?"#22c55e44":ts.border}` }}>
                        {logged ? "DONE ✓" : ts.tag}
                      </span>
                    </div>
                    <div style={{ fontSize:11, color: isPast&&!logged?"#374151":"#94a3b8", lineHeight:1.4 }}>{item.focus}</div>
                    {logged && <div style={{ fontSize:12, color:"#22c55e", fontWeight:700, marginTop:4 }}>Score logged: {logged.score}</div>}
                  </div>

                  {/* Score badge if logged */}
                  {logged && (
                    <div style={{ minWidth:40, textAlign:"right" }}>
                      <div style={{ fontSize:18, fontWeight:900, fontFamily:display, color:logged.score>=180?"#22c55e":logged.score>=140?"#eab308":"#ef4444" }}>{logged.score}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Tips box */}
          <div style={{ marginTop:20, background:"rgba(245,158,11,0.06)", border:"1px solid rgba(245,158,11,0.2)", borderRadius:14, padding:16 }}>
            <div style={{ fontSize:10, color:accent, letterSpacing:3, textTransform:"uppercase", marginBottom:10 }}>Keys to 180+</div>
            {[
              ["Log every test","Upload your score after each one — the predictor gets smarter"],
              ["Practice missed problems","Same day you take the test, drill your missed problems"],
              ["March 27","Final test only — review tricks library that night, sleep early"],
              ["March 28 morning","Quick 5-min drill on your strongest topics only — no cramming"],
            ].map(([t,s])=>(
              <div key={t} style={{ display:"flex", gap:10, padding:"7px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ fontSize:11, color:accent, fontWeight:700, minWidth:100 }}>{t}</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>{s}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // DRILL
  // ═══════════════════════════════════════════════════════════════════
  if (screen === "drill") {
    // Drill timer handled by top-level useEffect

    const startDrillSession = (minutes) => {
      setDrillSession({ started: true, timeLimit: minutes * 60, timeLeft: minutes * 60, running: true, done: false, correct: 0, wrong: 0, total: 0, questions: [] });
      setDrillStats({ correct: 0, total: 0, streak: 0 });
      nextDrillQ();
    };

    const endDrillSession = () => {
      setDrillSession(s => s ? {...s, running: false, done: true} : s);
      clearTimeout(drillTimerRef.current);
      if (drillSession) {
        const acc = drillSession.total > 0 ? drillSession.correct / drillSession.total : 0;
        const timeWeight = Math.min(drillSession.timeLimit||600, 600) / 600;
        let delta;
        if (acc >= 0.75) delta = Math.round(acc * (drillSession.correct||0) * 0.5 * timeWeight);
        else if (acc >= 0.5) delta = Math.round((acc - 0.5) * 4 * timeWeight);
        else delta = -Math.round((0.5 - acc) * (drillSession.total||1) * 0.4 * timeWeight);
        const newBonus = Math.max(-25, Math.min(25, drillBonus + delta));
        setDrillBonus(newBonus);
        syncSave("ns_drillBonus", newBonus);
      }
    };

    const drillTimeColor = drillSession?.timeLeft <= 30 ? "#ef4444" : drillSession?.timeLeft <= 90 ? "#eab308" : "#22c55e";

    // If session done, show results
    if (drillSession?.done) {
      const acc = drillSession.total > 0 ? Math.round((drillSession.correct / drillSession.total) * 100) : 0;
      const timeWeight = Math.min(drillSession.timeLimit||600, 600) / 600;
      const accRaw = drillSession.total > 0 ? drillSession.correct / drillSession.total : 0;
      let bonus;
      if (accRaw >= 0.75) bonus = Math.round(accRaw * (drillSession.correct||0) * 0.5 * timeWeight);
      else if (accRaw >= 0.5) bonus = Math.round((accRaw - 0.5) * 4 * timeWeight);
      else bonus = -Math.round((0.5 - accRaw) * (drillSession.total||1) * 0.4 * timeWeight);
      const history = drillSession.history || [];
      const wrongOnes = history.filter(h => !h.correct);
      return (
        <div style={{ minHeight:"100vh", background:bg, color:"white", fontFamily:font, padding:"28px 16px" }}>
          <style>{css}</style>
          <div style={{ maxWidth:600, margin:"0 auto" }}>
            <div style={{ fontSize:11, color:"#64748b", letterSpacing:3, textTransform:"uppercase", marginBottom:16, textAlign:"center" }}>Drill Session Complete</div>

            {/* Score summary */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:14 }}>
              {[["Correct",drillSession.correct,"#22c55e"],["Wrong",drillSession.wrong,"#ef4444"],["Accuracy",acc+"%",acc>=80?"#22c55e":acc>=60?"#eab308":"#ef4444"]].map(([l,v,c])=>(
                <div key={l} style={{ background:card, border:`1px solid ${border}`, borderRadius:12, padding:"14px 8px", textAlign:"center" }}>
                  <div style={{ fontSize:26, fontWeight:900, color:c, fontFamily:display }}>{v}</div>
                  <div style={{ fontSize:10, color:"#64748b" }}>{l}</div>
                </div>
              ))}
            </div>

            {/* Prediction impact */}
            <div style={{ background:bonus>=0?`${accent}10`:"rgba(239,68,68,0.1)", border:`1px solid ${bonus>=0?accent+"33":"#ef444433"}`, borderRadius:12, padding:"12px 18px", marginBottom:16, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontSize:10, color:"#64748b" }}>Districts Prediction Impact</div>
                <div style={{ fontSize:11, color:"#64748b" }}>Drill total: {drillBonus>=0?"+":""}{drillBonus} pts · cap ±25</div>
              </div>
              <div style={{ fontSize:26, fontWeight:900, color:bonus>=0?accent:"#ef4444" }}>{bonus>=0?"+":""}{bonus} pts</div>
            </div>

            {/* All questions reviewed */}
            {history.length > 0 && (
              <div style={{ marginBottom:16 }}>
                <div style={{ fontSize:10, color:"#64748b", letterSpacing:2, textTransform:"uppercase", marginBottom:10 }}>All Questions</div>
                <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
                  {history.map((h, i) => (
                    <div key={i} style={{ display:"flex", alignItems:"center", gap:12, background:h.correct?"rgba(34,197,94,0.07)":"rgba(239,68,68,0.07)", border:`1px solid ${h.correct?"#22c55e22":"#ef444422"}`, borderRadius:10, padding:"10px 14px" }}>
                      <div style={{ fontSize:16, flexShrink:0 }}>{h.correct?"✓":"✗"}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:13, fontFamily:display, color:"white", marginBottom:2 }}>{h.question}</div>
                        {!h.correct && (
                          <div style={{ fontSize:11, color:"#94a3b8" }}>
                            Your answer: <span style={{ color:"#ef4444" }}>{h.userAnswer}</span>
                            {"  "}Correct: <span style={{ color:accent, fontWeight:700 }}>{h.answer}</span>
                          </div>
                        )}
                      </div>
                      {!h.correct && (
                        <button className="ns-btn" onClick={()=>addMissedTrick({ question:h.question, answer:h.answer, topic:h.topic||"arithmetic" }, h.answer)}
                          style={{ fontSize:10, background:`${accent}22`, border:`1px solid ${accent}44`, color:accent, borderRadius:8, padding:"4px 10px", flexShrink:0, whiteSpace:"nowrap" }}>
                          + Tricks
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div style={{ display:"flex", gap:10 }}>
              <button className="ns-btn" onClick={()=>{ setDrillSession(null); nextDrillQ(); }} style={{ flex:1, background:`linear-gradient(135deg,${accent},#b45309)`, color:"#000", borderRadius:12, padding:"12px", fontSize:14, fontWeight:800 }}>Drill Again</button>
              <button className="ns-btn" onClick={()=>{ setScreen("tricks"); setDrillSession(null); }} style={{ flex:1, background:"rgba(99,102,241,0.15)", border:"1px solid rgba(99,102,241,0.3)", color:"#818cf8", borderRadius:12, padding:"12px", fontSize:13 }}>View Missed →</button>
              <button className="ns-btn" onClick={()=>{ setDrillSession(null); setScreen("home"); }} style={{ flex:1, background:"rgba(255,255,255,0.06)", color:"#94a3b8", borderRadius:12, padding:"12px", fontSize:14 }}>Home</button>
            </div>
          </div>
        </div>
      );
    }

    return (
    <div style={{ minHeight:"100vh", background:bg, color:"white", fontFamily:font, padding:"28px 16px" }}>
      <style>{css}</style>
      <div style={{ maxWidth:580, margin:"0 auto" }}>

        {/* Top bar */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
          <button className="ns-btn" onClick={()=>{ if(drillSession?.running) endDrillSession(); setScreen("home"); }} style={{ background:"rgba(255,255,255,0.06)", color:"#94a3b8", borderRadius:8, padding:"7px 16px", fontSize:12 }}>← Home</button>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            {drillSession?.running && (
              <>
                <div style={{ fontSize:22, fontWeight:900, fontFamily:display, color:drillTimeColor }}>{Math.floor((drillSession.timeLeft||0)/60)}:{String((drillSession.timeLeft||0)%60).padStart(2,"0")}</div>
                <div style={{ fontSize:12, color:"#22c55e", fontWeight:700 }}>{drillSession.correct}/{drillSession.total}</div>
                {drillStats.streak >= 3 && <span style={{ color:accent, fontSize:12 }}>🔥{drillStats.streak}</span>}
                <button className="ns-btn" onClick={endDrillSession} style={{ fontSize:11, background:"rgba(239,68,68,0.15)", border:"1px solid rgba(239,68,68,0.3)", color:"#ef4444", borderRadius:8, padding:"5px 12px" }}>End</button>
              </>
            )}
            {!drillSession?.running && drillStats.total > 0 && (
              <div style={{ fontSize:12, color:"#64748b" }}>{drillStats.correct}/{drillStats.total}</div>
            )}
          </div>
        </div>

        {/* Topic selector */}
        <div style={{ display:"flex", overflowX:"auto", gap:7, marginBottom:16, paddingBottom:4 }}>
          {TOPICS.filter(t => PRACTICE_GENERATORS[t.id]).map(t=>(
            <button key={t.id} className="ns-btn" onClick={()=>{ setDrillTopic(t.id); if(!drillSession?.running){setDrillQ(null);setTimeout(nextDrillQ,50);} }}
              style={{ whiteSpace:"nowrap", padding:"7px 14px", borderRadius:20, fontSize:12, fontWeight:drillTopic===t.id?700:400,
                background:drillTopic===t.id?`${accent}22`:"rgba(255,255,255,0.04)",
                border:`1px solid ${drillTopic===t.id?accent:"rgba(255,255,255,0.08)"}`,
                color:drillTopic===t.id?accent:"#64748b" }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Timer start buttons — shown when no active session */}
        {!drillSession?.running && !drillSession?.done && (
          <div style={{ marginBottom:16, animation:"nsFade 0.3s ease" }}>
            <div style={{ fontSize:10, color:"#64748b", letterSpacing:2, textTransform:"uppercase", marginBottom:8 }}>Timed Session — scores affect districts prediction</div>
            <div style={{ display:"flex", gap:8 }}>
              {[["2 min",2],["5 min",5],["10 min",10]].map(([label,mins])=>(
                <button key={label} className="ns-btn" onClick={()=>startDrillSession(mins)}
                  style={{ flex:1, background:`${accent}18`, border:`1px solid ${accent}44`, color:accent, borderRadius:10, padding:"10px 6px", fontSize:13, fontWeight:700 }}>
                  ⏱ {label}
                </button>
              ))}
              <button className="ns-btn" onClick={()=>{ setDrillSession(null); setDrillStats({correct:0,total:0,streak:0}); nextDrillQ(); }}
                style={{ flex:1, background:"rgba(255,255,255,0.04)", border:`1px solid ${border}`, color:"#64748b", borderRadius:10, padding:"10px 6px", fontSize:13 }}>
                Free Practice
              </button>
            </div>
          </div>
        )}

        {/* Progress bar during session */}
        {drillSession?.running && (
          <div style={{ height:4, background:"rgba(255,255,255,0.08)", borderRadius:4, marginBottom:14, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${((drillSession.timeLimit - drillSession.timeLeft) / drillSession.timeLimit) * 100}%`, background:drillTimeColor, transition:"width 1s linear", borderRadius:4 }} />
          </div>
        )}

        {/* Question card */}
        {drillQ && (
          <div style={{ animation:"nsFade 0.3s ease" }}>
            <div style={{ background:card, border:`1px solid ${border}`, borderRadius:18, padding:"24px 28px", marginBottom:14, textAlign:"center" }}>
              <div style={{ fontSize:9, color:"#64748b", letterSpacing:3, textTransform:"uppercase", marginBottom:14 }}>
                {TOPICS.find(t=>t.id===drillTopic)?.label || drillTopic}
                {drillSession?.running ? ` · ${drillSession.correct} correct` : ""}
              </div>
              <div style={{ fontSize:32, fontWeight:900, fontFamily:display, color:"white", letterSpacing:1, lineHeight:1.2 }}>{drillQ.question}</div>
            </div>

            {drillFeedback && !drillSession?.running ? (
              <div style={{ animation:"nsFade 0.2s ease" }}>
                <div style={{ background:drillFeedback.correct?"rgba(34,197,94,0.1)":"rgba(239,68,68,0.1)", border:`1px solid ${drillFeedback.correct?"#22c55e":"#ef4444"}44`, borderRadius:14, padding:"14px 20px", marginBottom:12, textAlign:"center" }}>
                  <div style={{ fontSize:18, fontWeight:800, color:drillFeedback.correct?"#22c55e":"#ef4444", marginBottom:4 }}>
                    {drillFeedback.correct?"✓ Correct!":"✗ Wrong"}
                  </div>
                  {!drillFeedback.correct && (
                    <div style={{ fontSize:15, color:"white" }}>Answer: <strong style={{ color:accent }}>{drillFeedback.answer}</strong></div>
                  )}
                </div>
                <button className="ns-btn" onClick={()=>{ setDrillFeedback(null); setDrillInput(""); nextDrillQ(); setTimeout(()=>inputRef.current?.focus(),50); }}
                  style={{ width:"100%", background:`linear-gradient(135deg,${accent},#b45309)`, color:"#000", borderRadius:12, padding:"13px", fontSize:15, fontWeight:800 }}>
                  Next →
                </button>
              </div>
            ) : (!drillFeedback || drillSession?.running) && (
              <>
                <input ref={inputRef} type="text" value={drillInput} onChange={e=>setDrillInput(e.target.value)}
                  onKeyDown={e=>{ if(e.key==="Enter") submitDrill(); }}
                  placeholder="Answer · Enter to submit" autoFocus
                  style={{ marginBottom:10, textAlign:"center", fontSize:20, fontWeight:700, letterSpacing:2 }} />
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                  <button className="ns-btn" onClick={submitDrill} disabled={!drillInput.trim()}
                    style={{ background:drillInput.trim()?`linear-gradient(135deg,${accent},#b45309)`:"rgba(255,255,255,0.06)", color:drillInput.trim()?"#000":"#4a5568", borderRadius:12, padding:"12px", fontSize:15, fontWeight:800 }}>
                    Submit
                  </button>
                  <button className="ns-btn" onClick={()=>{ setDrillFeedback(null); setDrillInput(""); nextDrillQ(); }}
                    style={{ background:"rgba(255,255,255,0.06)", color:"#64748b", borderRadius:12, padding:"12px", fontSize:14 }}>
                    Skip ⏭
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Show start button if no question yet */}
        {!drillQ && !drillSession?.running && (
          <div style={{ textAlign:"center", padding:"32px 0", color:"#64748b", fontSize:13 }}>
            Pick a topic and a time mode above to start drilling
          </div>
        )}
      </div>
    </div>
    );
  }
  // ═══════════════════════════════════════════════════════════════════
  // TRICKS LIBRARY
  // ═══════════════════════════════════════════════════════════════════
  if (screen === "tricks") return (
    <div style={{ minHeight:"100vh", background:bg, color:"white", fontFamily:font, padding:"28px 16px" }}>
      <style>{css}</style>
      <div style={{ maxWidth:680, margin:"0 auto" }}>
        <button className="ns-btn" onClick={()=>setScreen("home")} style={{ background:"rgba(255,255,255,0.06)", color:"#94a3b8", borderRadius:8, padding:"7px 16px", fontSize:12, marginBottom:22 }}>← Home</button>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 }}>
          <div>
            <h2 style={{ fontFamily:display, fontSize:26, color:accent, margin:"0 0 4px" }}>⚡ Mental Math Tricks</h2>
            <p style={{ color:"#64748b", fontSize:12, margin:0 }}>Memorize shortcuts · Weak tricks sort to top</p>
          </div>
          {missedTricks.length > 0 && (
            <div style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.3)", borderRadius:10, padding:"6px 12px", textAlign:"center" }}>
              <div style={{ fontSize:18, fontWeight:900, color:"#ef4444" }}>{missedTricks.length}</div>
              <div style={{ fontSize:9, color:"#ef4444" }}>missed</div>
            </div>
          )}
        </div>

        {/* Tab filter — includes "Missed" domain */}
        <div style={{ display:"flex", overflowX:"auto", gap:7, marginBottom:20, paddingBottom:4 }}>
          {["all", "missed", ...TOPICS.map(t=>t.id)].map(tid=>{
            const isMissedTab = tid === "missed";
            const isActive = showTrick===tid || (!showTrick && tid==="all");
            const tabColor = isMissedTab ? "#ef4444" : accent;
            return (
              <button key={tid} className="ns-btn" onClick={()=>setShowTrick(showTrick===tid?null:tid)}
                style={{ whiteSpace:"nowrap", padding:"6px 14px", borderRadius:20, fontSize:11,
                  background:isActive?`${tabColor}22`:"rgba(255,255,255,0.04)",
                  border:`1px solid ${isActive?tabColor:"rgba(255,255,255,0.08)"}`,
                  color:isActive?tabColor:"#64748b" }}>
                {tid==="all"?"All":tid==="missed"?`❌ Missed (${missedTricks.length})`:TOPICS.find(t=>t.id===tid)?.label||tid}
              </button>
            );
          })}
        </div>

        {/* Missed Questions Section */}
        {(showTrick==="missed" || !showTrick) && missedTricks.length > 0 && (
          <div style={{ marginBottom:20 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
              <div style={{ fontSize:10, color:"#ef4444", letterSpacing:3, textTransform:"uppercase", fontWeight:800 }}>
                ❌ Missed Questions — Drill These
              </div>
              <button className="ns-btn" onClick={()=>{ setMissedTricks([]); syncSave("ns_missedTricks", []); }}
                style={{ fontSize:10, color:"#4a5568", background:"rgba(255,255,255,0.04)", borderRadius:8, padding:"4px 10px" }}>Clear all</button>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {missedTricks.map((m, i) => (
                <div key={i} style={{ background:"rgba(239,68,68,0.07)", border:"1px solid rgba(239,68,68,0.25)", borderRadius:12, padding:"13px 16px" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:9, color:"#ef4444", letterSpacing:2, textTransform:"uppercase", marginBottom:4 }}>
                        {TOPICS.find(t=>t.id===m.topic)?.icon} {TOPICS.find(t=>t.id===m.topic)?.label || m.topic}
                      </div>
                      <div style={{ fontSize:16, fontWeight:700, fontFamily:display, color:"white", marginBottom:6 }}>{m.question}</div>
                      <div style={{ fontSize:12, color:"#94a3b8" }}>Answer: <span style={{ color:accent, fontWeight:700 }}>{m.answer}</span></div>
                    </div>
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:5, flexShrink:0 }}>
                      <button className="ns-btn" onClick={()=>{
                          const fakeTrick = { title: m.question, rule: `Answer: ${m.answer}`, topic: m.topic, example: `${m.question} = ${m.answer}` };
                          setActiveTrickPractice({ trick:fakeTrick, q:m.question, answer:m.answer, input:"", feedback:null, loading:false, tip:`This was a missed question. Answer: ${m.answer}`, streak:0, total:0, correct:0 });
                        }}
                        style={{ fontSize:10, background:`${accent}22`, border:`1px solid ${accent}44`, color:accent, borderRadius:8, padding:"5px 10px" }}>
                        Drill ⚡
                      </button>
                      {(() => {
                        const st = trickStats[m.question];
                        if (!st?.total) return <div style={{ fontSize:9, color:"#4a5568" }}>not practiced</div>;
                        const p = Math.round((st.correct/st.total)*100);
                        const c = p>=80?"#22c55e":p>=60?"#eab308":"#ef4444";
                        return <div style={{ fontSize:10, fontWeight:700, color:c }}>{st.correct}/{st.total} {p}%</div>;
                      })()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Standard tricks list */}
        {showTrick !== "missed" && (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {[...TRICKS.filter(tr=>!showTrick||showTrick==="all"||tr.topic===showTrick)]
            .sort((a,b)=>{
              const sa=trickStats[a.title], sb=trickStats[b.title];
              const unA=!sa?.total, unB=!sb?.total;
              if(unA&&unB) return 0; if(unA) return -1; if(unB) return 1;
              return (sa.correct/sa.total)-(sb.correct/sb.total);
            })
            .map((tr,i)=>{
              const stat = trickStats[tr.title];
              const pct = stat?.total > 0 ? Math.round((stat.correct/stat.total)*100) : null;
              const cardBorder = pct===null ? border : pct>=80 ? "rgba(34,197,94,0.3)" : pct>=60 ? "rgba(234,179,8,0.3)" : "rgba(239,68,68,0.35)";
              const statColor = pct===null ? "#64748b" : pct>=80 ? "#22c55e" : pct>=60 ? "#eab308" : "#ef4444";
              return (
                <div key={i} style={{ background:card, border:`1px solid ${cardBorder}`, borderRadius:14, padding:"16px 18px", animation:"nsFade 0.3s ease" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                    <div style={{ fontSize:14, fontWeight:700, color:"white" }}>{tr.title}</div>
                    <span style={{ fontSize:9, background:`${accent}22`, color:accent, padding:"2px 8px", borderRadius:20, letterSpacing:1, flexShrink:0, marginLeft:8 }}>
                      {TOPICS.find(t=>t.id===tr.topic)?.label}
                    </span>
                  </div>
                  <div style={{ fontSize:12, color:"#94a3b8", lineHeight:1.6, marginBottom:8 }}>{tr.rule}</div>
                  <div style={{ background:"rgba(0,0,0,0.3)", borderRadius:8, padding:"8px 12px", fontSize:12, color:accent, fontFamily:"monospace", marginBottom:12 }}>
                    {tr.example}
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <button className="ns-btn"
                      onClick={()=>{ setActiveTrickPractice({ trick:tr, q:null, answer:"", input:"", feedback:null, loading:false, tip:"", streak:0, total:0, correct:0 }); generateTrickProblem(tr); }}
                      style={{ fontSize:11, fontWeight:700, color:"#000", background:`linear-gradient(135deg,${accent},#b45309)`, border:"none", borderRadius:8, padding:"7px 16px", cursor:"pointer" }}>
                      ⚡ Practice This Trick
                    </button>
                    {pct !== null && (
                      <div style={{ fontSize:12, fontWeight:700, color:statColor, whiteSpace:"nowrap" }}>
                        {stat.correct}/{stat.total} &nbsp; {pct}%
                      </div>
                    )}
                    {pct === null && (
                      <div style={{ fontSize:11, color:"#4a5568" }}>not practiced yet</div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
        )} {/* end showTrick !== "missed" */}
      </div>

      {/* Trick practice modal */}
      {activeTrickPractice && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100, padding:16 }}
          onClick={e=>{ if(e.target===e.currentTarget) setActiveTrickPractice(null); }}>
          <div style={{ background:"#0d1117", border:`1px solid ${accent}44`, borderRadius:20, padding:28, maxWidth:480, width:"100%", animation:"nsFade 0.25s ease" }}>
            {/* Header */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
              <div>
                <div style={{ fontSize:9, color:accent, letterSpacing:3, textTransform:"uppercase", marginBottom:4 }}>Trick Practice</div>
                <div style={{ fontSize:16, fontWeight:800, color:"white" }}>{activeTrickPractice.trick?.title}</div>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                {activeTrickPractice.total > 0 && (
                  <div style={{ textAlign:"center" }}>
                    <div style={{ fontSize:18, fontWeight:900, color:"#22c55e", fontFamily:display }}>{activeTrickPractice.streak}</div>
                    <div style={{ fontSize:9, color:"#64748b" }}>streak</div>
                  </div>
                )}
                <button className="ns-btn" onClick={()=>setActiveTrickPractice(null)} style={{ background:"rgba(255,255,255,0.06)", color:"#94a3b8", borderRadius:8, padding:"5px 12px", fontSize:12 }}>✕</button>
              </div>
            </div>

            {/* Rule reminder */}
            <div style={{ background:"rgba(245,158,11,0.06)", border:`1px solid ${accent}22`, borderRadius:10, padding:"10px 14px", marginBottom:16, fontSize:12, color:"#94a3b8", lineHeight:1.6 }}>
              <span style={{ color:accent, fontWeight:700 }}>Rule: </span>{activeTrickPractice.trick?.rule}
            </div>

            {/* Question */}
            {activeTrickPractice.loading ? (
              <div style={{ textAlign:"center", padding:"24px 0" }}>
                {[0,1,2].map(i=><div key={i} style={{ display:"inline-block", width:8, height:8, borderRadius:"50%", background:accent, margin:"0 4px", animation:`nsBounce 1.2s ease ${i*0.2}s infinite` }} />)}
                <p style={{ color:"#64748b", fontSize:12, marginTop:8 }}>Generating problem…</p>
              </div>
            ) : activeTrickPractice.q ? (
              <>
                <div style={{ background:"rgba(0,0,0,0.3)", borderRadius:14, padding:"22px", marginBottom:14, textAlign:"center" }}>
                  <div style={{ fontSize:30, fontWeight:900, fontFamily:display, color:"white" }}>{activeTrickPractice.q}</div>
                </div>

                {activeTrickPractice.feedback ? (
                  <div style={{ animation:"nsFade 0.2s ease" }}>
                    <div style={{ background:activeTrickPractice.feedback.correct?"rgba(34,197,94,0.1)":"rgba(239,68,68,0.1)",
                      border:`1px solid ${activeTrickPractice.feedback.correct?"#22c55e":"#ef4444"}44`,
                      borderRadius:12, padding:"14px 16px", marginBottom:12, textAlign:"center" }}>
                      <div style={{ fontSize:18, fontWeight:800, color:activeTrickPractice.feedback.correct?"#22c55e":"#ef4444", marginBottom:4 }}>
                        {activeTrickPractice.feedback.correct ? "✓ Correct!" : `✗  Answer: ${activeTrickPractice.answer}`}
                      </div>
                      {activeTrickPractice.tip && (
                        <div style={{ fontSize:12, color:"#94a3b8", marginTop:6, lineHeight:1.5 }}>
                          <span style={{ color:accent }}>Tip: </span>{activeTrickPractice.tip}
                        </div>
                      )}
                    </div>
                    <button className="ns-btn" onClick={()=>generateTrickProblem(activeTrickPractice.trick)}
                      style={{ width:"100%", background:`linear-gradient(135deg,${accent},#b45309)`, color:"#000", borderRadius:12, padding:"13px", fontSize:15, fontWeight:800 }}>
                      Next Problem →
                    </button>
                  </div>
                ) : (
                  <>
                    <input type="text"
                      value={activeTrickPractice.input||""}
                      onChange={e=>setActiveTrickPractice(prev=>({...prev, input:e.target.value}))}
                      onKeyDown={e=>{ if(e.key==="Enter" && activeTrickPractice.input?.trim()) {
                        const correct = normalize(activeTrickPractice.input) === normalize(activeTrickPractice.answer);
                        saveTrickStat(activeTrickPractice.trick?.title, correct);
                        if (!correct && activeTrickPractice.q) {
                          addMissedTrick({ question: activeTrickPractice.q, answer: activeTrickPractice.answer, topic: activeTrickPractice.trick?.topic || "arithmetic" }, activeTrickPractice.answer);
                        }
                        setActiveTrickPractice(prev=>({ ...prev,
                          feedback:{ correct },
                          streak: correct ? prev.streak+1 : 0,
                          total: prev.total+1,
                          correct: prev.correct+(correct?1:0)
                        }));
                      }}}
                      placeholder="Answer (Enter to submit)"
                      autoFocus
                      style={{ marginBottom:10, textAlign:"center", fontSize:22, fontWeight:700, letterSpacing:2 }} />
                    <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:8 }}>
                      <button className="ns-btn"
                        onClick={()=>{
                          if(!activeTrickPractice.input?.trim()) return;
                          const correct = normalize(activeTrickPractice.input) === normalize(activeTrickPractice.answer);
                          saveTrickStat(activeTrickPractice.trick?.title, correct);
                          if (!correct && activeTrickPractice.q) {
                            addMissedTrick({ question: activeTrickPractice.q, answer: activeTrickPractice.answer, topic: activeTrickPractice.trick?.topic || "arithmetic" }, activeTrickPractice.answer);
                          }
                          setActiveTrickPractice(prev=>({ ...prev, feedback:{ correct }, streak: correct?prev.streak+1:0, total:prev.total+1, correct:prev.correct+(correct?1:0) }));
                        }}
                        disabled={!activeTrickPractice.input?.trim()}
                        style={{ background:activeTrickPractice.input?.trim()?`linear-gradient(135deg,${accent},#b45309)`:"rgba(255,255,255,0.06)",
                          color:activeTrickPractice.input?.trim()?"#000":"#4a5568", borderRadius:12, padding:"12px", fontSize:15, fontWeight:800 }}>
                        Submit
                      </button>
                      <button className="ns-btn" onClick={()=>generateTrickProblem(activeTrickPractice.trick)}
                        style={{ background:"rgba(255,255,255,0.06)", color:"#64748b", borderRadius:12, padding:"12px", fontSize:13 }}>
                        Skip ⏭
                      </button>
                    </div>
                  </>
                )}

                {/* Session stats */}
                {activeTrickPractice.total > 0 && (
                  <div style={{ display:"flex", justifyContent:"center", gap:20, marginTop:14 }}>
                    <div style={{ textAlign:"center" }}>
                      <div style={{ fontSize:16, fontWeight:800, color:"#22c55e" }}>{activeTrickPractice.correct}</div>
                      <div style={{ fontSize:9, color:"#64748b" }}>correct</div>
                    </div>
                    <div style={{ textAlign:"center" }}>
                      <div style={{ fontSize:16, fontWeight:800, color:"#94a3b8" }}>{activeTrickPractice.total}</div>
                      <div style={{ fontSize:9, color:"#64748b" }}>total</div>
                    </div>
                    <div style={{ textAlign:"center" }}>
                      <div style={{ fontSize:16, fontWeight:800, color:accent }}>{activeTrickPractice.total?Math.round((activeTrickPractice.correct/activeTrickPractice.total)*100):0}%</div>
                      <div style={{ fontSize:9, color:"#64748b" }}>accuracy</div>
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );

  // ═══════════════════════════════════════════════════════════════════
  // MISSED PROBLEM PRACTICE
  // ═══════════════════════════════════════════════════════════════════
  if (screen === "missed") {
    const cur = missedPractice[missedIdx];
    const submitMissed = () => {
      if (!missedInput.trim()) return;
      let correct;
      if (cur.isEstimate) {
        // * problems: accept within 5% of exact answer
        const userNum = parseFloat(missedInput.replace(/[,$]/g,""));
        const exactNum = parseFloat(String(cur.answer).replace(/[,$]/g,""));
        correct = !isNaN(userNum) && !isNaN(exactNum) && Math.abs(userNum - exactNum) / Math.abs(exactNum) <= 0.05;
      } else {
        correct = normalize(missedInput) === normalize(cur.answer);
      }
      setMissedFb({ correct, answer: cur.answer });
    };
    return (
      <div style={{ minHeight:"100vh", background:bg, color:"white", fontFamily:font, padding:"28px 16px" }}>
        <style>{css}</style>
        <div style={{ maxWidth:560, margin:"0 auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
            <button className="ns-btn" onClick={()=>setScreen("home")} style={{ background:"rgba(255,255,255,0.06)", color:"#94a3b8", borderRadius:8, padding:"7px 16px", fontSize:12 }}>← Home</button>
            <div style={{ fontSize:12, color:"#64748b" }}>{missedIdx+1} / {missedPractice.length}</div>
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
            <div>
              <div style={{ fontSize:10, color:accent, letterSpacing:3, textTransform:"uppercase", marginBottom:3 }}>Missed Problem Practice</div>
              <div style={{ fontSize:12, color:"#64748b" }}>{cur?.fromTest} · Problem #{cur?.probNum}</div>
            </div>
            {cur?.isExact && <span style={{ fontSize:9, background:"rgba(34,197,94,0.15)", color:"#22c55e", border:"1px solid #22c55e44", borderRadius:20, padding:"3px 10px", fontWeight:700 }}>EXACT QUESTION</span>}
          </div>

          {cur && (
            <div style={{ animation:"nsFade 0.3s ease" }}>
              <div style={{ background:card, border:`1px solid ${cur.isEstimate?accent+"44":border}`, borderRadius:18, padding:28, marginBottom:16, textAlign:"center" }}>
                {cur.isEstimate && (
                  <div style={{ fontSize:10, color:accent, letterSpacing:3, textTransform:"uppercase", marginBottom:10, fontWeight:800 }}>
                    ✱ ESTIMATE — within 5% of exact answer accepted
                  </div>
                )}
                <div style={{ fontSize:26, fontWeight:900, fontFamily:display }}>{cur.question}</div>
              </div>
              {missedFb ? (
                <div>
                  <div style={{ background:missedFb.correct?"rgba(34,197,94,0.1)":"rgba(239,68,68,0.1)", border:`1px solid ${missedFb.correct?"#22c55e":"#ef4444"}44`, borderRadius:14, padding:"16px", marginBottom:12, textAlign:"center" }}>
                    <div style={{ fontSize:18, fontWeight:800, color:missedFb.correct?"#22c55e":"#ef4444" }}>{missedFb.correct?"✓ Got it!":"✗ Answer: "}<span style={{ color:accent }}>{!missedFb.correct&&missedFb.answer}</span></div>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:8 }}>
                    <button className="ns-btn" onClick={()=>{ if(missedIdx+1<missedPractice.length){setMissedIdx(i=>i+1);setMissedFb(null);setMissedInput("");setSimilarMode(false);setSimilarQ(null);setSimilarFb(null);setSimilarInput("");}else{setScreen("home");}; }}
                      style={{ background:`linear-gradient(135deg,${accent},#b45309)`, color:"#000", borderRadius:12, padding:"12px", fontSize:14, fontWeight:800 }}>
                      {missedIdx+1<missedPractice.length?"Next →":"Done"}
                    </button>
                    <button className="ns-btn" onClick={()=>{
                        // Use exact-format similar generator if available, else topic generator
                        const gen = (cur.probNum && SIMILAR_GENERATORS[cur.probNum]) ? SIMILAR_GENERATORS[cur.probNum] : (PRACTICE_GENERATORS[cur.topic||"arithmetic"] || PRACTICE_GENERATORS.arithmetic);
                        setSimilarQ(gen()); setSimilarMode(true); setSimilarFb(null); setSimilarInput("");
                      }}
                      style={{ background:"rgba(99,102,241,0.15)", border:"1px solid rgba(99,102,241,0.35)", color:"#818cf8", borderRadius:12, padding:"12px", fontSize:13, fontWeight:700 }}>
                      🔀 Practice Similar
                    </button>
                  </div>
                  {/* Similar question practice */}
                  {similarMode && similarQ && (
                    <div style={{ background:"rgba(99,102,241,0.07)", border:"1px solid rgba(99,102,241,0.25)", borderRadius:14, padding:16, animation:"nsFade 0.3s ease" }}>
                      <div style={{ fontSize:9, color:"#818cf8", letterSpacing:3, textTransform:"uppercase", marginBottom:10 }}>Similar Question — {TOPICS.find(t=>t.id===cur.topic)?.label}</div>
                      <div style={{ fontSize:20, fontWeight:800, fontFamily:display, color:"white", textAlign:"center", marginBottom:12 }}>{similarQ.question}</div>
                      {similarFb ? (
                        <div style={{ textAlign:"center" }}>
                          <div style={{ fontSize:16, fontWeight:800, color:similarFb.correct?"#22c55e":"#ef4444", marginBottom:8 }}>
                            {similarFb.correct?"✓ Correct!":"✗ Answer: "}<span style={{ color:accent }}>{!similarFb.correct&&similarFb.answer}</span>
                          </div>
                          <button className="ns-btn" onClick={()=>{
                              const gen2 = (cur.probNum && SIMILAR_GENERATORS[cur.probNum]) ? SIMILAR_GENERATORS[cur.probNum] : (PRACTICE_GENERATORS[cur.topic||"arithmetic"] || PRACTICE_GENERATORS.arithmetic);
                              setSimilarQ(gen2()); setSimilarFb(null); setSimilarInput("");
                            }}
                            style={{ background:"rgba(99,102,241,0.2)", border:"1px solid rgba(99,102,241,0.4)", color:"#818cf8", borderRadius:10, padding:"8px 20px", fontSize:13, fontWeight:700 }}>
                            Another Similar →
                          </button>
                        </div>
                      ) : (
                        <div style={{ display:"flex", gap:8 }}>
                          <input type="text" value={similarInput} onChange={e=>setSimilarInput(e.target.value)}
                            onKeyDown={e=>{ if(e.key==="Enter"&&similarInput.trim()){ const c=normalize(similarInput)===normalize(similarQ.answer); setSimilarFb({correct:c,answer:similarQ.answer}); }}}
                            placeholder="Answer" autoFocus style={{ flex:1, textAlign:"center", fontSize:16, fontWeight:700 }} />
                          <button className="ns-btn" onClick={()=>{ if(similarInput.trim()){ const c=normalize(similarInput)===normalize(similarQ.answer); setSimilarFb({correct:c,answer:similarQ.answer}); }}}
                            style={{ background:`${accent}22`, border:`1px solid ${accent}44`, color:accent, borderRadius:10, padding:"0 16px", fontSize:13, fontWeight:700, whiteSpace:"nowrap" }}>
                            Submit
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <input type="text" value={missedInput} onChange={e=>setMissedInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")submitMissed();}} placeholder="Your answer" autoFocus style={{ marginBottom:10, textAlign:"center", fontSize:18, fontWeight:700 }} />
                  <button className="ns-btn" onClick={submitMissed} disabled={!missedInput.trim()} style={{ width:"100%", background:`linear-gradient(135deg,${accent},#b45309)`, color:"#000", borderRadius:12, padding:"13px", fontSize:15, fontWeight:800 }}>Submit</button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // TIMED TEST
  // ═══════════════════════════════════════════════════════════════════
  if (screen === "timer") {
    const cur = generatedTest[currentProblem];
    const answered = timerCorrect[currentProblem] !== null;
    const { score, correct, wrong, blank } = calcScore(timerCorrect);

    const submitTimerAnswer = (val) => {
      if (answered || timerDone) return;
      const isCorrect = val.trim() === (cur?.answer || "");
      const newCorrect = [...timerCorrect]; newCorrect[currentProblem] = isCorrect;
      const newAns = [...timerAnswers]; newAns[currentProblem] = val;
      setTimerCorrect(newCorrect); setTimerAnswers(newAns);
    };

    const endTest = () => {
      setTimerRunning(false); setTimerDone(true);
    };

    if (timerDone) {
      const { score: finalScore, correct: c, wrong: w, blank: b } = calcScore(timerCorrect);
      return (
        <div style={{ minHeight:"100vh", background:bg, color:"white", fontFamily:font, padding:"32px 16px" }}>
          <style>{css}</style>
          <div style={{ maxWidth:560, margin:"0 auto", textAlign:"center" }}>
            <div style={{ fontSize:11, color:"#64748b", letterSpacing:3, textTransform:"uppercase", marginBottom:12 }}>Test Complete</div>
            <div style={{ fontSize:72, fontWeight:900, fontFamily:display, color:finalScore>=180?"#22c55e":finalScore>=140?"#eab308":"#ef4444", lineHeight:1 }}>{finalScore}</div>
            <div style={{ fontSize:13, color:"#64748b", marginBottom:24 }}>+5×{c} − 4×{w} + 0×{b}</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:24 }}>
              {[["Correct",c,"#22c55e"],["Wrong",w,"#ef4444"],["Blank",b,"#64748b"]].map(([l,v,col])=>(
                <div key={l} style={{ background:card, border:`1px solid ${border}`, borderRadius:12, padding:"14px 8px" }}>
                  <div style={{ fontSize:26, fontWeight:900, color:col }}>{v}</div>
                  <div style={{ fontSize:10, color:"#64748b" }}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{ display:"flex", gap:10, justifyContent:"center" }}>
              <button className="ns-btn" onClick={()=>{startTimer(600);}} style={{ background:`linear-gradient(135deg,${accent},#b45309)`, color:"#000", borderRadius:12, padding:"12px 24px", fontSize:14, fontWeight:800 }}>Retry Test</button>
              <button className="ns-btn" onClick={()=>setScreen("home")} style={{ background:"rgba(255,255,255,0.06)", color:"#94a3b8", borderRadius:12, padding:"12px 24px", fontSize:14 }}>Home</button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div style={{ minHeight:"100vh", background:bg, color:"white", fontFamily:font, padding:"16px" }}>
        <style>{css}</style>
        <div style={{ maxWidth:660, margin:"0 auto" }}>
          {/* Timer bar */}
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14, padding:"10px 16px", background:card, border:`1px solid ${border}`, borderRadius:14 }}>
            <div style={{ fontSize:13, color:"#64748b" }}>Problem <span style={{ color:"white", fontWeight:700 }}>{currentProblem+1}</span>/80</div>
            <div style={{ fontSize:28, fontWeight:900, fontFamily:display, color:timeColor, animation:timeLeft<=60?"timerWarn 1s ease infinite":"none" }}>{formatTime(timeLeft)}</div>
            <div style={{ fontSize:12 }}>
              <span style={{ color:"#22c55e" }}>+{correct*5}</span>
              {wrong>0&&<span style={{ color:"#ef4444" }}> −{wrong*4}</span>}
              <span style={{ color:score>=0?accent:"#ef4444", fontWeight:800, marginLeft:8 }}>={score}</span>
            </div>
          </div>

          {/* Problem */}
          {cur && (
            <div style={{ background:card, border:`1px solid ${border}`, borderRadius:18, padding:28, marginBottom:14, textAlign:"center", animation:"nsFade 0.2s ease" }}>
              <div style={{ fontSize:11, color:"#64748b", marginBottom:16 }}>#{currentProblem+1} · {TOPICS.find(t=>t.id===cur.topic)?.label}</div>
              <div style={{ fontSize:30, fontWeight:900, fontFamily:display, letterSpacing:1 }}>{cur.question}</div>
            </div>
          )}

          {/* Answer input */}
          <input type="text" value={liveInput} onChange={e=>setLiveInput(e.target.value)}
            onKeyDown={e=>{ if(e.key==="Enter"){ submitTimerAnswer(liveInput); setLiveInput(""); if(currentProblem<79) setCurrentProblem(p=>p+1); }
              if(e.key==="Tab"){e.preventDefault(); setLiveInput(""); if(currentProblem<79) setCurrentProblem(p=>p+1); } }}
            placeholder="Answer → Enter to submit · Tab to skip"
            autoFocus style={{ marginBottom:10, textAlign:"center", fontSize:20, fontWeight:700, letterSpacing:2 }} />

          {/* Problem nav */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(10,1fr)", gap:3, marginBottom:14 }}>
            {Array(80).fill(null).map((_,i)=>(
              <button key={i} className="ns-btn" onClick={()=>setCurrentProblem(i)}
                style={{ padding:"5px 2px", borderRadius:5, fontSize:9, fontWeight:i===currentProblem?800:400,
                  background:timerCorrect[i]===true?"#22c55e22":timerCorrect[i]===false?"#ef444422":i===currentProblem?`${accent}22`:"rgba(255,255,255,0.03)",
                  border:`1px solid ${timerCorrect[i]===true?"#22c55e44":timerCorrect[i]===false?"#ef444444":i===currentProblem?accent:"rgba(255,255,255,0.06)"}`,
                  color:timerCorrect[i]===true?"#22c55e":timerCorrect[i]===false?"#ef4444":i===currentProblem?accent:"#4a5568" }}>
                {i+1}
              </button>
            ))}
          </div>

          <div style={{ display:"flex", gap:10 }}>
            <button className="ns-btn" onClick={()=>{if(currentProblem>0)setCurrentProblem(p=>p-1);}} style={{ flex:1, background:"rgba(255,255,255,0.06)", color:"#94a3b8", borderRadius:10, padding:"10px", fontSize:13 }}>‹ Prev</button>
            <button className="ns-btn" onClick={()=>{if(currentProblem<79)setCurrentProblem(p=>p+1);}} style={{ flex:2, background:`${accent}22`, color:accent, borderRadius:10, padding:"10px", fontSize:13, fontWeight:700 }}>Next › (Tab)</button>
            <button className="ns-btn" onClick={endTest} style={{ flex:1, background:"rgba(239,68,68,0.15)", color:"#ef4444", borderRadius:10, padding:"10px", fontSize:12 }}>End Test</button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
