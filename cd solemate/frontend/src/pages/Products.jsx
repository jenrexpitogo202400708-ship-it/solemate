import { useEffect, useState } from "react";
import { supabase } from "../api/supabase";

export default function Products() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*");

      if (error) {
        console.error(error.message);
        return;
      }

      setProducts(data);
    };

    fetchProducts();
  }, []);

  return (
    <div>
      <h1>Our Shoes</h1>

      {products.map((shoe) => (
        <div key={shoe.id}>
          <img src={shoe.image_url} alt={shoe.name} width="150" />
          <h3>{shoe.name}</h3>
          <p>₱{shoe.price}</p>
        </div>
      ))}
    </div>
  );
}