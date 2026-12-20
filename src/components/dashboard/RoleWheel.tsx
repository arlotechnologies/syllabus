'use client';
import { WheelCarousel, type WheelCarouselItem } from '@/components/ui/wheel-carousel';

/** Brand-coloured wheel picker. Controlled: pass the active index and listen for changes. */
const RoleWheel = ({ items, activeIndex, onActiveChange }: { items: WheelCarouselItem[]; activeIndex: number; onActiveChange: (index: number) => void }) => (
  <div className="overflow-x-auto rounded-3xl">
    <div className="mx-auto min-w-[640px]">
      <WheelCarousel
        mode="light"
        items={items}
        activeIndex={activeIndex}
        onActiveChange={(_, i) => onActiveChange(i)}
        contentWidth={760}
        photoWidth={34}
        photoAspect="4/3"
        radius={240}
        visibleItems={5}
        spacing={16}
        background="#f4f2fe"
        textColor="rgba(26, 26, 28, 0.32)"
        selectedColor="#5a19be"
        markerColor="#864ffe"
        photoRadius={20}
      />
    </div>
  </div>
);

export default RoleWheel;
