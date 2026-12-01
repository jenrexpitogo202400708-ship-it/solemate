
import { NavLink } from "react-router-dom";
import {
  House,
  ShoppingBag,
  ShoppingCart,
  UserRound,
  Sparkles,
} from "lucide-react";
import { useCart } from "../context/CartContext";

export default function BottomNav() {
  const { totalItems } = useCart();

  const links = [
    { to: "/", label: "Home", icon: House },
    { to: "/products", label: "Shop", icon: ShoppingBag },
    { to: "/ai-assistant", label: "AI Find", icon: Sparkles },
    { to: "/cart", label: "Cart", icon: ShoppingCart },
    { to: "/login", label: "Account", icon: UserRound },
  ];

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }
          aria-label={label}
        >
          <span className="nav-icon">
            <Icon size={21} />
            {to === "/cart" && totalItems > 0 && (
              <span className="cart-badge">{totalItems}</span>
            )}
          </span>
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
