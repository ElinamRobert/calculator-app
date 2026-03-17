type DisplayProps = {
  value: string;
};

export default function Display({ value }: DisplayProps) {
  return (
    <div className="bg-black text-white text-right text-3xl p-4 rounded mb-4">
      {value}
    </div>
  );
}