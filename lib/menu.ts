export type MenuMeta = {
  image: string;
  tag: string;
  kcal: number;
  price: string;
};

export type MenuFields = {
  name: string;
  kcal?: number | null;
  price?: number | null;
  tag?: string | null;
  image?: string | null;
};

const MENU: Record<string, MenuMeta> = {
  "millet bowl": { image: "/food/millet-bowl.jpg", tag: "Veg", kcal: 540, price: "₹189" },
  "quinoa salad": { image: "/food/quinoa-salad.jpg", tag: "Vegan", kcal: 420, price: "₹169" },
  "lentil stew": { image: "/food/lentil-stew.jpg", tag: "Veg", kcal: 480, price: "₹159" },
};

export const PHOTO_CHOICES = [
  { image: "/food/millet-bowl.jpg", label: "Millet bowl" },
  { image: "/food/quinoa-salad.jpg", label: "Quinoa salad" },
  { image: "/food/lentil-stew.jpg", label: "Lentil stew" },
  { image: "/food/veg-wrap.jpg", label: "Vegetable wrap" },
];

export function menuFor(name: string, fields?: MenuFields): MenuMeta {
  const fallback = MENU[name.toLowerCase()] ?? {
    image: "/food/veg-wrap.jpg",
    tag: "Veg",
    kcal: 500,
    price: "₹179",
  };
  return {
    image: fields?.image || fallback.image,
    tag: fields?.tag || fallback.tag,
    kcal: fields?.kcal ?? fallback.kcal,
    price: fields?.price ? `₹${fields.price}` : fallback.price,
  };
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
