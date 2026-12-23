import { PaperTree } from "@/designs/paper-village/pieces";
import { Piece, Texture, useUid, WaxSeal } from "@/designs/shared";
import { star } from "@/lib/art";

const stars = [
  [62, 128, 11],
  [104, 206, 7],
  [540, 132, 11],
  [496, 210, 7],
];

/** The sealed envelope on the home page: red paper, a snowy hem and a gold seal. */
export function HomeEnvelope() {
  const id = useUid();
  return (
    <div className="relative w-full" style={{ aspectRatio: "600 / 400" }}>
      <div className="absolute inset-x-[5%] -bottom-[8%] h-[16%] rounded-[50%] bg-[#05141f]/55 blur-xl" />
      <Piece w={600} h={400}>
        <defs>
          <Texture id={`${id}t`} name="paper" />
          <clipPath id={`${id}c`}>
            <rect width="600" height="400" rx="6" />
          </clipPath>
          <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b93d2b" />
            <stop offset=".12" stopColor="#dd5a44" />
            <stop offset="1" stopColor="#d04a35" />
          </linearGradient>
        </defs>
        <g clipPath={`url(#${id}c)`}>
          <rect width="600" height="400" fill="#c94632" />
          <path d="M0,0 L300,226 L0,400Z" fill="#7d2015" opacity=".16" />
          <path d="M600,0 L300,226 L600,400Z" fill="#7d2015" opacity=".26" />
          <path d="M0,398 L282,184 Q300,170 318,184 L600,398Z" fill="#5c140c" opacity=".25" />
          <path d="M0,400 L284,192 Q300,180 316,192 L600,400Z" fill="#d5513c" />
          {stars.map(([x, y, r]) => (
            <path key={x} d={star(x, y, r, r * 0.46, 5)} fill="#f7c948" />
          ))}
          <path d="M0,350 C110,318 210,362 330,344 S520,322 600,346 V400 H0Z" fill="#bcd9e6" />
          <PaperTree x={64} y={366} h={92} fill="#2f8f8b" />
          <PaperTree x={118} y={372} h={62} fill="#3a7d5c" />
          <PaperTree x={540} y={366} h={96} fill="#2f8f8b" />
          <PaperTree x={486} y={372} h={58} fill="#3a7d5c" />
          <path d="M0,374 C130,350 260,384 380,368 S540,356 600,370 V400 H0Z" fill="#ffffff" />
          <path d="M0,0 H600 L320,232 Q300,248 280,232Z" transform="translate(0 9)" fill="#4a0f08" opacity=".3" />
          <path d="M0,0 H600 L320,232 Q300,248 280,232Z" fill={`url(#${id}f)`} />
          <path d="M30,9 H570 L316,215 Q300,228 284,215Z" fill="none" stroke="#fff3d6" strokeWidth="2.500" strokeDasharray="9 6" />
          <rect width="600" height="400" fill={`url(#${id}t)`} />
        </g>
      </Piece>
      <div className="absolute top-[58%] left-1/2 aspect-square w-[20%] -translate-x-1/2 -translate-y-1/2">
        <WaxSeal seed={14} base="#f2b632" dark="#a86a0c" light="#ffe08a" mark={(fill) => <path d={star(60, 60, 31, 13, 5)} fill={fill} />} />
      </div>
    </div>
  );
}
