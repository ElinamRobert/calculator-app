type ButtonProps = {
    label: string;
  };
  
  export default function Button({ label }: ButtonProps) {
    return (
      <button className="bg-gray-700 text-white p-4 rounded text-xl hover:bg-gray-600">
        {label}
      </button>
    );
  }