export type MenuMeta = {
  image: string;
  tag: string;
  kcal: number;
  price: string;
};

const MENU: Record<string, MenuMeta> = {
  "millet bowl": { image: "/food/millet-bowl.jpg", tag: "Veg", kcal: 540, price: "₹189" },
  "quinoa salad": { image: "/food/quinoa-salad.jpg", tag: "Vegan", kcal: 420, price: "₹169" },
  "lentil stew": { image: "/food/lentil-stew.jpg", tag: "Veg", kcal: 480, price: "₹159" },
};

export function menuFor(name: string): MenuMeta {
  return (
    MENU[name.toLowerCase()] ?? {
      image: "/food/veg-wrap.jpg",
      tag: "Veg",
      kcal: 500,
      price: "₹179",
    }
  );
}

export function formatSlot(slot: string): string {
  const date = new Date(slot);
  if (Number.isNaN(date.getTime())) return slot;
  return date.toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}
