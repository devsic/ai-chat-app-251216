import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@radix-ui/react-avatar';
import { ProfileImage } from './profile-image';
import { Settings } from 'lucide-react';
import { FunctionCall, FunctionResponse } from '@/lib/mcp/function-types';

interface CyworldLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  header: React.ReactNode;
  footer: React.ReactNode;
  className?: string;
  onThemeToggle: () => void;
  mcpToolsToggle?: React.ReactNode;
}

export function Miniroom() {
  return (
    <div className="w-full h-48 bg-white border border-[#eee] mb-4 relative overflow-hidden group rounded-[2px] shrink-0">
      {/* Background (Room) */}
      <div className="absolute inset-0 pointer-events-none">
         {/* Wall */}
         <div className="h-[65%] bg-[#f4f4f4] border-b border-[#aaa] relative bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
            {/* Window */}
            <div className="absolute top-4 right-16 w-24 h-20 bg-[#cce0ff] border-4 border-white shadow-inner flex overflow-hidden">
               <div className="absolute top-0 bottom-0 left-1/2 w-1 bg-white"></div>
               <div className="absolute top-1/2 left-0 right-0 h-1 bg-white"></div>
               <div className="absolute -right-4 -top-4 w-8 h-8 bg-yellow-100 rounded-full blur-md opacity-50"></div> {/* Sun/Moon glow */}
            </div>
            
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 border border-[#ccc] text-[10px] text-[#555] shadow-sm font-dotum z-10">
               Today is.. <span className="text-orange-500 font-bold">Happy</span>
            </div>
         </div>
         {/* Floor */}
         <div className="h-[35%] bg-[#e8e8e8] relative" style={{ 
             backgroundImage: "linear-gradient(45deg, #d0d0d0 25%, transparent 25%, transparent 75%, #d0d0d0 75%, #d0d0d0), linear-gradient(45deg, #d0d0d0 25%, transparent 25%, transparent 75%, #d0d0d0 75%, #d0d0d0)",
             backgroundSize: "20px 20px",
             backgroundPosition: "0 0, 10px 10px"
         }}></div>
      </div>

      {/* Speech Bubble */}
      <div className="absolute top-16 left-24 bg-white px-3 py-1 rounded border border-[#333] shadow-sm z-20 animate-bounce cursor-pointer hover:scale-105 transition-transform hidden md:block">
        <p className="text-xs font-dotum">무엇이든 물어보세요!</p>
        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-white border-b border-r border-[#333] rotate-45"></div>
      </div>

      {/* Avatar (Minime) - AI Character */}
      <div className="absolute bottom-[20%] left-1/2 transform -translate-x-1/2 z-10 flex flex-col items-center group-hover:-translate-y-1 transition-transform duration-300">
         <div className="relative w-12 h-16">
            {/* Head */}
            <div className="w-10 h-10 bg-[#ffe0bd] rounded-full mx-auto relative border border-[#dab08c] z-10 shadow-sm">
               <div className="absolute top-4 left-2 w-1 h-1 bg-black rounded-full"></div>
               <div className="absolute top-4 right-2 w-1 h-1 bg-black rounded-full"></div>
               <div className="absolute top-6 left-3 w-4 h-1.5 border-b-2 border-red-400 rounded-full opacity-60"></div> {/* Smile */}
               <div className="absolute top-5 left-1 w-2 h-1 bg-pink-200 rounded-full opacity-50"></div> {/* Blush */}
               <div className="absolute top-5 right-1 w-2 h-1 bg-pink-200 rounded-full opacity-50"></div> {/* Blush */}
               {/* Hat/Accessory */}
               <div className="absolute -top-3 left-0 w-10 h-6 bg-blue-500 rounded-t-full border border-blue-600 flex justify-center">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full mt-1"></div>
               </div>
            </div>
            {/* Body */}
            <div className="w-8 h-8 bg-blue-400 mx-auto -mt-1 rounded-sm border border-blue-500 relative z-0">
               <div className="absolute top-1 left-1/2 transform -translate-x-1/2 w-2 h-4 bg-white opacity-30"></div>
               <div className="absolute top-2 left-[-2px] w-2 h-3 bg-blue-400 border border-blue-500 rounded-l-sm transform -rotate-12"></div> {/* Arm L */}
               <div className="absolute top-2 right-[-2px] w-2 h-3 bg-blue-400 border border-blue-500 rounded-r-sm transform rotate-12"></div> {/* Arm R */}
            </div>
            {/* Legs */}
            <div className="flex justify-center -mt-1 gap-1">
               <div className="w-3 h-4 bg-gray-700 rounded-b-sm border border-gray-800"></div>
               <div className="w-3 h-4 bg-gray-700 rounded-b-sm border border-gray-800"></div>
            </div>
         </div>
         <div className="text-[10px] text-[#234c88] font-bold mt-1 bg-white/80 px-1.5 py-0.5 rounded border border-[#ddd] font-dotum">
           주인장
         </div>
      </div>
      
      {/* Furniture: Desk */}
      <div className="absolute bottom-[25%] right-12 z-0 hidden md:block">
          <div className="w-24 h-14 bg-[#8b5a2b] border border-[#5c3a1b] rounded-sm relative shadow-md flex items-end justify-center">
             {/* Drawers */}
             <div className="absolute right-1 top-1 bottom-1 w-6 bg-[#6d4621] border border-[#4a2f16] flex flex-col justify-around py-1">
                <div className="w-3 h-0.5 bg-[#4a2f16] mx-auto rounded-sm"></div>
                <div className="w-3 h-0.5 bg-[#4a2f16] mx-auto rounded-sm"></div>
                <div className="w-3 h-0.5 bg-[#4a2f16] mx-auto rounded-sm"></div>
             </div>
             {/* Computer */}
             <div className="absolute -top-8 left-2 w-10 h-8 bg-[#e0e0e0] border border-[#999] rounded-sm flex items-center justify-center">
                <div className="w-8 h-6 bg-[#333] border border-[#666]"></div>
             </div>
             <div className="absolute -top-1 left-2 w-10 h-1 bg-[#ccc]"></div> {/* Keyboard */}
          </div>
          {/* Chair */}
          <div className="absolute bottom-2 right-[88px] w-8 h-10 bg-[#333] rounded-t-md border border-[#111]">
             <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-4 bg-gray-400"></div>
             <div className="absolute bottom-0 left-0 w-8 h-1 bg-gray-400"></div>
          </div>
      </div>

      {/* Furniture: Rug & Plant */}
      <div className="absolute bottom-[25%] left-12 z-0 hidden md:block">
          {/* Rug */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-20 h-8 bg-pink-200 rounded-[50%] border border-pink-300 opacity-80 rotate-3"></div>
          
          <div className="w-10 h-16 relative -mt-4">
             <div className="absolute bottom-0 w-10 h-10 bg-[#cc7a00] rounded-b-lg border border-[#995c00] flex flex-col justify-end overflow-hidden">
                <div className="w-full h-2 bg-[#995c00] opacity-30 mb-1"></div>
             </div>
             <div className="absolute bottom-10 left-2 w-6 h-12 bg-green-500 rounded-full border border-green-700 transform -rotate-15 origin-bottom"></div>
             <div className="absolute bottom-10 right-2 w-6 h-12 bg-green-500 rounded-full border border-green-700 transform rotate-15 origin-bottom"></div>
             <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 w-4 h-14 bg-green-400 rounded-full border border-green-600 origin-bottom"></div>
          </div>
      </div>
    </div>
  )
}

export function CyworldLayout({
  children,
  sidebar,
  header,
  footer,
  className,
  onThemeToggle,
  mcpToolsToggle,
}: CyworldLayoutProps) {
  return (
    <div className={cn("min-h-screen bg-[#aebfd0] p-4 md:p-8 flex items-center justify-center font-dotum", className)} style={{ backgroundImage: "url('/cyworld-pattern.png'), linear-gradient(to bottom, #aebfd0, #aebfd0)" }}>
      <div className="w-full max-w-6xl bg-white rounded-xl shadow-[10px_10px_0_0_rgba(0,0,0,0.1)] border border-[#858585] p-1 flex gap-1 h-[90vh]">
        {/* Outer dotted border */}
        <div className="border border-dashed border-[#aebfd0] rounded-lg w-full h-full flex flex-col md:flex-row gap-4 p-4 bg-[#f0f0f0] relative">
          
          {/* Decorative Ring Bindings */}
          <div className="absolute left-[270px] top-10 h-[90%] w-4 hidden md:flex flex-col justify-between z-10">
             {[...Array(8)].map((_, i) => (
                <div key={i} className="w-6 h-2 bg-[#999] rounded-full shadow-sm -ml-3 border border-[#666]"></div>
             ))}
          </div>

          {/* Left Column (Profile) - Hidden on very small screens or adaptable */}
          <div className="w-full md:w-64 bg-white rounded-lg border border-[#dcdcdc] p-3 flex flex-col gap-3 shrink-0 h-48 md:h-full z-20">
            <div className="bg-[#f0f0f0] border border-[#dcdcdc] p-1 text-center text-xs text-[#555] mb-2 hidden md:block">
              TODAY <span className="text-red-500 font-bold">28</span> | TOTAL 12345
            </div>
            
            <div className="flex-1 bg-[#f0f0f0] border border-[#dcdcdc] flex flex-row md:flex-col items-center p-4 gap-4 overflow-hidden">
              <div className="w-32 h-32 md:w-48 md:h-48 bg-white border border-[#dcdcdc] flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                {/* Profile Image Component */}
                <ProfileImage />
              </div>
              
              <div className="flex-1 w-full text-center space-y-3 md:block">
                <div className="hidden md:block">
                   <p className="text-sm font-bold text-[#333]"> 
                     <span className="text-[#234c88]">AI 도우미</span>님의 미니홈피
                   </p>
                   <p className="text-xs text-[#777] mt-1">"일촌평 남겨주세요~"</p>
                </div>
                
                <div className="h-[1px] w-full bg-[#dcdcdc] my-2 hidden md:block border-b border-white"></div>
                
                <div className="text-xs text-[#555] text-left w-full space-y-1.5 px-1">
                  <div className="flex items-center gap-1">
                     <span className="font-bold text-[#234c88]">이름</span>
                     <span>AI 도우미</span>
                  </div>
                  <div className="flex items-center gap-1">
                     <span className="font-bold text-[#234c88]">생일</span>
                     <span>2024.01.01</span>
                  </div>
                  <div className="flex items-center gap-1">
                     <span className="font-bold text-[#234c88]">성별</span>
                     <span>알수없음</span>
                  </div>
                  <p className="md:hidden truncate">...</p>
                </div>

                <div className="mt-8 w-full hidden md:block space-y-1">
                   <div className="text-xs text-left mb-1 font-bold text-[#234c88] flex items-center gap-1">
                     <span className="text-orange-500">▶</span> 파도타기
                   </div>
                   <select className="w-full border border-[#dcdcdc] text-xs p-1 bg-white focus:outline-none">
                     <option>코딩하는 일촌들 ▼</option>
                   </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (Main Content) */}
          <div className="flex-1 flex flex-col h-full relative min-w-0 z-20 pl-2">
            
            {/* Title Bar */}
            <div className="flex items-end justify-between mb-2 px-2 shrink-0">
              <div className="text-[#234c88] font-bold text-lg truncate flex items-center gap-2">
                <span>사이좋은 사람들, 싸이월드</span>
                <span className="text-xs font-normal text-[#666] mt-1">http://www.cyworld.com/ai_helper</span>
              </div>
              <div className="text-xs text-[#555] mb-1 whitespace-nowrap ml-2 flex items-center gap-2">
                {mcpToolsToggle}
                <Link href="/mcp-servers" className="hover:underline text-[#234c88] flex items-center gap-1">
                  <Settings className="h-3 w-3" />
                  MCP 관리
                </Link>
                <button className="hover:underline text-[#ff6600] flex items-center gap-1" onClick={onThemeToggle}>
                  <span>🍊</span> 보노보노 테마로
                </button>
              </div>
            </div>

            {/* Main White Box */}
            <div className="flex-1 bg-white rounded-lg border border-[#dcdcdc] p-4 flex flex-col relative min-h-0 shadow-sm">
              
              {/* Miniroom Section */}
              <Miniroom />

              {/* Content Area (Chat) */}
              <div className="flex-1 overflow-hidden flex flex-col">
                <div className="border-b border-[#eee] pb-2 mb-2 flex justify-between items-center shrink-0">
                   <div className="flex items-center gap-2">
                      <h2 className="text-[#234c88] font-bold text-sm">일촌평</h2>
                      <span className="text-[#234c88] font-bold text-xs">({React.Children.count(children)})</span>
                   </div>
                   <div className="text-xs text-[#999] truncate ml-2">사생활 보호를 위해 쉿! 비밀이야</div>
                </div>
                
                <div className="flex-1 overflow-y-auto bg-white border border-[#eee] p-4 space-y-2 font-gulim text-sm scrollbar-hide shadow-inner bg-[url('https://www.transparenttextures.com/patterns/notebook.png')]">
                  {children}
                </div>

                {/* Footer (Input) */}
                <div className="mt-3 bg-[#f6f6f6] p-3 border border-[#eee] rounded shrink-0 shadow-inner">
                  {footer}
                </div>
              </div>

              {/* Right Side Tabs (Desktop only) */}
              <div className="absolute -right-[34px] top-8 flex flex-col gap-1 hidden md:flex">
                {['홈', '프로필', '사진첩', '게시판', '방명록', '일촌평'].map((tab, i) => (
                  <div 
                    key={tab}
                    className={cn(
                      "w-[30px] py-2 text-xs text-center border border-[#858585] rounded-r-md cursor-pointer transition-colors",
                      tab === '일촌평' 
                        ? "bg-white text-[#333] border-l-white -ml-[1px] font-bold" 
                        : "bg-[#234c88] text-white hover:bg-[#1b3a6b]"
                    )}
                  >
                    {tab}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function IlchonpyeongEntry({
  message,
  date,
  isUser,
  functionCalls,
  functionResponses
}: {
  message: string,
  date: string,
  isUser: boolean,
  functionCalls?: FunctionCall[],
  functionResponses?: FunctionResponse[]
}) {
  return (
    <div className="flex items-start text-xs border-b border-[#eee] border-dashed py-2 last:border-0 group hover:bg-gray-50 transition-colors">
       <div className="shrink-0 mr-2 mt-0.5">
         <span className="font-bold text-[#234c88] cursor-pointer hover:underline">
           {isUser ? '방문자' : '주인장'}
         </span>
         <span className="text-[#999] font-normal mx-1">
           ({isUser ? '일촌' : '본인'})
         </span>
       </div>
       <div className="flex-1 text-[#333] leading-relaxed break-all">
         {message}
         {!isUser && functionCalls && functionCalls.length > 0 && (
           <div className="mt-2 space-y-1">
             {functionCalls.map((funcCall, idx) => {
               const response = functionResponses?.find(r => r.name === funcCall.name);
               return (
                 <div key={idx} className="bg-[#f0f0f0] border border-[#ddd] p-2 rounded text-[10px]">
                   <div className="font-bold text-[#234c88] mb-1">
                     🔧 {funcCall.name}
                   </div>
                   <div className="text-[#666] mb-1">
                     <span className="font-bold">Args:</span> {JSON.stringify(funcCall.args)}
                   </div>
                   {response && (
                     <div className="text-[#666]">
                       <span className="font-bold">Response:</span> {JSON.stringify(response.response)}
                     </div>
                   )}
                 </div>
               );
             })}
           </div>
         )}
         <span className="text-[#999] text-[10px] ml-2 font-tahoma inline-block">({date})</span>
       </div>
       <div className="ml-2 text-[#ccc] cursor-pointer hover:text-red-500 hidden group-hover:block" title="삭제">
         x
       </div>
    </div>
  );
}
