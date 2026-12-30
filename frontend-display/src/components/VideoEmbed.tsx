import React from "react";

const VideoEmbed: React.FC = () => {
  return (
    <section className="hidden md:flex col-span-5 row-span-4 bg-white/95 rounded-3xl overflow-hidden shadow-md flex-col relative border border-slate-200/70">
      <div className="relative flex-grow flex items-center justify-center p-4">
        <iframe
          width={560}
          height={315}
          className="w-full h-auto aspect-video border-none rounded-xl"
          src="https://www.youtube.com/embed/dgFS_Vh7TYo?autoplay=1&loop=1&playlist=dgFS_Vh7TYo&controls=0&modestbranding=1&mute=1"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="Video Profil PPKASN Kemensetneg"
        ></iframe>
      </div>
    </section>
  );
};

export default VideoEmbed;
