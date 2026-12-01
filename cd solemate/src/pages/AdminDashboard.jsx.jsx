import { testEmail } from "../api/email";
import { useEffect, useState } from "react";
import { supabase } from "../api/supabase";
import { useAuth } from "../context/AuthContext";
import "./Admin.css";

const blank = {
    name: "",
    category: "Sneakers",
    description: "",
    price: "",
    stock: "",
    sizes: [],
    image_url: ""
};

const shoeSizes = [
    "35", "36", "37", "38",
    "39", "40", "41", "42",
    "43", "44", "45", "46"
];

const categories = [
    "Sneakers",
    "Running",
    "Basketball",
    "Casual",
    "Formal"
];

export default function Admin() {
    const { logout, user, authReady } = useAuth();

    const [products, P] = useState([]);
    const [orders, O] = useState([]);
    const [customers, C] = useState([]);
    const [form, F] = useState(blank);
    const [error, E] = useState("");
    const [success, S] = useState("");
    const [tab, T] = useState("Overview");
    const [busy, B] = useState(false);
    const [imageError, setImageError] = useState(false);
    const [emailSending, setEmailSending] = useState(false);

    async function handleTestEmail() {
        if (emailSending) return;

        setEmailSending(true);
        E("");
        S("");

        try {
            await testEmail();

            S("Test email accepted! Please check your Gmail inbox.");
        } catch (err) {
            E(err.message || "Unable to send test email.");
        } finally {
            setEmailSending(false);
        }
    }

    const tabs = [
        "Overview",
        "Products",
        "Inventory",
        "Orders",
        "Customers",
        "Sales"
    ];

    // LOAD SUPABASE DATA

    async function load() {
        B(true);
        E("");

        try {
            const [p, o, c] = await Promise.all([
                supabase
                    .from("products")
                    .select("*")
                    .order("id"),

                supabase
                    .from("orders")
                    .select("*")
                    .order("created_at", {
                        ascending: false
                    }),

                supabase.rpc("admin_customers")
            ]);

            if (!p.error) P(p.data || []);
            if (!o.error) O(o.data || []);
            if (!c.error) C(c.data || []);

            E(
                p.error?.message ||
                o.error?.message ||
                c.error?.message ||
                ""
            );

        } catch (err) {
            E(err.message || "Unable to load data.");
        } finally {
            B(false);
        }
    }

    useEffect(() => {
        if (user?.role === "admin") {
            load();
        }
    }, [user?.id, user?.role]);

    // UPDATE FORM

    function updateForm(key, value) {
        F(previous => ({
            ...previous,
            [key]: value
        }));

        if (key === "image_url") {
            setImageError(false);
        }
    }

    // SELECT AVAILABLE SHOE SIZES

    function toggleSize(size) {
        F(previous => {
            const currentSizes = previous.sizes || [];

            return {
                ...previous,
                sizes: currentSizes.includes(size)
                    ? currentSizes.filter(s => s !== size)
                    : [...currentSizes, size].sort(
                        (a, b) => Number(a) - Number(b)
                    )
            };
        });
    }

    // CLEAR FORM

    function clearForm() {
        F({ ...blank });
        setImageError(false);
        E("");
        S("");
    }

    // VALIDATE IMAGE URL

    function validImageUrl(value) {
        if (!value.trim()) return true;

        try {
            const url = new URL(value);

            return (
                url.protocol === "https:" ||
                url.protocol === "http:"
            );
        } catch {
            return false;
        }
    }

    // ADD OR UPDATE PRODUCT

    async function save(e) {
        e.preventDefault();

        E("");
        S("");

        if (!form.name.trim()) {
            E("Please enter a product name.");
            return;
        }

        if (
            form.price === "" ||
            !Number.isFinite(Number(form.price)) ||
            Number(form.price) <= 0
        ) {
            E("Please enter a valid price.");
            return;
        }

        if (
            form.stock === "" ||
            !Number.isInteger(Number(form.stock)) ||
            Number(form.stock) < 0
        ) {
            E("Please enter a valid stock quantity.");
            return;
        }

        if (
            Number(form.stock) > 0 &&
            !form.sizes?.length
        ) {
            E("Please select at least one available shoe size.");
            return;
        }

        if (!validImageUrl(form.image_url)) {
            E("Please enter a valid image URL.");
            return;
        }

        B(true);

        try {
            const values = {
                name: form.name.trim(),
                category: form.category,
                description: form.description.trim(),
                price: Number(form.price),
                stock: Number(form.stock),
                sizes: form.sizes || [],
                image_url: form.image_url.trim()
            };

            const result = form.id
                ? await supabase
                    .from("products")
                    .update(values)
                    .eq("id", form.id)
                    .select("id")
                    .single()

                : await supabase
                    .from("products")
                    .insert(values)
                    .select("id")
                    .single();

            if (result.error) {
                throw result.error;
            }

            S(
                form.id
                    ? "Product updated successfully!"
                    : "Product added successfully!"
            );

            F({ ...blank });
            setImageError(false);

            await load();

        } catch (err) {
            E(err.message || "Unable to save product.");
        } finally {
            B(false);
        }
    }

    // EDIT PRODUCT

    function editProduct(product) {
        E("");
        S("");
        setImageError(false);

        F({
            id: product.id,
            name: product.name || "",
            category: product.category || "Sneakers",
            description: product.description || "",
            price: product.price ?? "",
            stock: product.stock ?? "",
            image_url: product.image_url || "",
            sizes: Array.isArray(product.sizes)
                ? product.sizes.map(String)
                : []
        });

        T("Products");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // DELETE PRODUCT

    async function remove(id) {
        if (!window.confirm("Delete this product?")) {
            return;
        }

        E("");
        S("");
        B(true);

        try {
            const { error } = await supabase
                .from("products")
                .delete()
                .eq("id", id)
                .select("id")
                .single();

            if (error) throw error;

            S("Product deleted successfully!");

            if (form.id === id) {
                F({ ...blank });
                setImageError(false);
            }

            await load();

        } catch (err) {
            E(err.message);
        } finally {
            B(false);
        }
    }

    // UPDATE ORDER STATUS

    async function advance(order) {
    const next = {
        pending: "confirmed",
        confirmed: "shipped",
        processing: "shipped",
        shipped: "delivered"
    }[order.status];

    if (!next) return;

    E("");
    S("");

    if (
        order.payment_method === "maya" &&
        order.payment_status !== "paid"
    ) {
        E("Awaiting Maya payment verification.");
        return;
    }

    B(true);

    try {
        const { error } = await supabase.rpc(
            "admin_order_status",
            {
                oid: order.id,
                next_status: next
            }
        );

        if (error) throw error;

        S(`Order marked as ${next}.`);

        await load();

    } catch (err) {
        E(err.message);
    } finally {
        B(false);
    }
}
    // LOGOUT

    async function handleLogout() {
        try {
            await logout();
        } catch (err) {
            E(err.message);
        }
    }

    // FORMAT CURRENCY

    const money = value =>
        `₱${Number(value || 0).toLocaleString(
            "en-PH",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        )}`;

    // DASHBOARD STATISTICS

    const totalStock = products.reduce(
        (sum, product) =>
            sum + Number(product.stock || 0),
        0
    );

    const lowStock = products.filter(
        product => Number(product.stock) <= 5
    );

    const deliveredOrders = orders.filter(
        order => order.status === "delivered"
    );

    const totalSales = deliveredOrders.reduce(
        (sum, order) =>
            sum + Number(order.total || 0),
        0
    );

    const pendingOrders = orders.filter(
        order => order.status === "pending"
    );

    // ADMIN ACCESS CHECK

    if (authReady === false) {
        return <p>Loading account...</p>;
    }

    if (user?.role !== "admin") {
        return (
            <div style={{ padding: 40 }}>
                <h2>Access Denied</h2>
                <p>Administrator access only.</p>
            </div>
        );
    }

    return (
        <div className="sa">

            {/* ADMIN NAVIGATION */}

            <aside>

                <h2>SoleMate Admin</h2>

                <small>{user?.email}</small>

                {tabs.map(item => (
                    <button
                        key={item}
                        className={
                            tab === item ? "selected" : ""
                        }
                        onClick={() => {
                            T(item);
                            E("");
                            S("");
                        }}
                    >
                        {item}
                    </button>
                ))}

                <button onClick={handleLogout}>
                    Log out
                </button>

            </aside>

            <main>

                <header>

                    <h1>{tab}</h1>

                    <button
                        onClick={load}
                        disabled={busy}
                    >
                        Refresh
                    </button>

                </header>

                {error && (
                    <p className="sa-error" role="alert">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="sa-success" role="status">
                        {success}
                    </p>
                )}

                {busy && <p>Loading...</p>}

                {/* OVERVIEW */}

                {tab === "Overview" && (
                    <>

                        <h2>Welcome back, Administrator</h2>

                        <div
                            style={{
                                background: "#f8f7f3",
                                padding: "16px",
                                borderRadius: "12px",
                                border: "1px solid #e9e6df",
                                marginBottom: "20px"
                            }}
                        >
                            <h3>Email Notifications</h3>

                            <p
                                style={{
                                    fontSize: "13px",
                                    color: "#77756f",
                                    marginBottom: "12px"
                                }}
                            >
                                Test your SoleMate Gmail notification system.
                            </p>

                            <button
                                type="button"
                                onClick={handleTestEmail}
                                disabled={emailSending}
                                style={{
                                    width: "100%",
                                    background: "#171717",
                                    color: "#ffffff",
                                    padding: "12px",
                                    border: "none",
                                    borderRadius: "8px",
                                    cursor: emailSending ? "wait" : "pointer",
                                    fontWeight: "600"
                                }}
                            >
                                {emailSending
                                    ? "Sending Email..."
                                    : "Send Test Email"}
                            </button>
                        </div>
                        <h2>Low Stock Alert</h2>

                        {lowStock.length === 0 ? (

                            <p>All products have sufficient stock.</p>

                        ) : (

                            lowStock.map(product => (

                                <div
                                    className="sa-stock-alert"
                                    key={product.id}
                                >

                                    <strong>{product.name}</strong>

                                    <span>
                                        {Number(product.stock) === 0
                                            ? "Out of stock"
                                            : `${product.stock} remaining`}
                                    </span>

                                </div>

                            ))

                        )}

                    </>
                )}

                {/* PRODUCT MANAGEMENT */}

                {tab === "Products" && (
                    <>

                        <h2>
                            {form.id
                                ? "Edit Product"
                                : "Add New Product"}
                        </h2>

                        <form
                            onSubmit={save}
                            className="sa-form"
                        >

                            {/* PRODUCT NAME */}

                            <label>

                                Product Name

                                <input
                                    type="text"
                                    placeholder="Enter shoe name"
                                    value={form.name}
                                    onChange={e =>
                                        updateForm("name", e.target.value)
                                    }
                                    required
                                />

                            </label>

                            {/* CATEGORY */}

                            <label>

                                Category

                                <select
                                    value={form.category}
                                    onChange={e =>
                                        updateForm("category", e.target.value)
                                    }
                                >

                                    {categories.map(category => (

                                        <option
                                            key={category}
                                            value={category}
                                        >
                                            {category}
                                        </option>

                                    ))}

                                </select>

                            </label>

                            {/* DESCRIPTION */}

                            <label>

                                Description

                                <textarea
                                    placeholder="Enter product description"
                                    value={form.description}
                                    onChange={e =>
                                        updateForm(
                                            "description",
                                            e.target.value
                                        )
                                    }
                                />

                            </label>

                            {/* PRICE */}

                            <label>

                                Price (PHP)

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    placeholder="2500"
                                    value={form.price}
                                    onChange={e =>
                                        updateForm("price", e.target.value)
                                    }
                                    required
                                />

                            </label>

                            {/* STOCK */}

                            <label>

                                Available Stock

                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="20"
                                    value={form.stock}
                                    onChange={e =>
                                        updateForm("stock", e.target.value)
                                    }
                                    required
                                />

                            </label>

                            {/* AVAILABLE SHOE SIZES */}

                            <div
                                style={{
                                    width: "100%",
                                    minWidth: 0,
                                    padding: "15px",
                                    background: "#f8f7f3",
                                    border: "1px solid #e9e6df",
                                    borderRadius: "12px",
                                    boxSizing: "border-box"
                                }}
                            >

                                <h3
                                    style={{
                                        fontSize: "15px",
                                        marginBottom: "8px"
                                    }}
                                >
                                    Available Shoe Sizes (EU)
                                </h3>

                                <p
                                    style={{
                                        fontSize: "12px",
                                        color: "#77756f",
                                        marginBottom: "15px"
                                    }}
                                >
                                    Select all available sizes for this product.
                                </p>

                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns:
                                            "repeat(3, minmax(0, 1fr))",
                                        gap: "8px"
                                    }}
                                >

                                    {shoeSizes.map(size => {

                                        const selected =
                                            form.sizes?.includes(size);

                                        return (

                                            <button
                                                key={size}
                                                type="button"
                                                aria-pressed={!!selected}
                                                className={
                                                    selected
                                                        ? "sa-size-button active"
                                                        : "sa-size-button"
                                                }
                                                onClick={() => toggleSize(size)}
                                                style={{
                                                    width: "100%",
                                                    minWidth: 0,
                                                    minHeight: "45px",
                                                    padding: "10px 4px",
                                                    borderRadius: "8px",
                                                    border: selected
                                                        ? "1px solid #c6a66b"
                                                        : "1px solid #dedbd5",
                                                    background: selected
                                                        ? "#c6a66b"
                                                        : "#ffffff",
                                                    color: "#171717",
                                                    fontWeight: "700",
                                                    cursor: "pointer"
                                                }}
                                            >

                                                {size}
                                                {selected && " ✓"}

                                            </button>

                                        );

                                    })}

                                </div>

                                <div
                                    style={{
                                        marginTop: "15px",
                                        padding: "12px",
                                        background: "#ffffff",
                                        borderRadius: "8px",
                                        fontSize: "12px",
                                        lineHeight: "1.6",
                                        color: "#987641",
                                        overflowWrap: "anywhere"
                                    }}
                                >

                                    <strong>Selected sizes:</strong>

                                    {" "}

                                    {form.sizes?.length
                                        ? form.sizes.join(", ")
                                        : "No sizes selected"}

                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        updateForm("sizes", [...shoeSizes])
                                    }
                                    style={{
                                        marginTop: "12px",
                                        width: "100%"
                                    }}
                                >
                                    Select All Sizes
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        updateForm("sizes", [])
                                    }
                                    style={{
                                        marginTop: "8px",
                                        width: "100%"
                                    }}
                                >
                                    Clear Selected Sizes
                                </button>

                            </div>

                            {/* IMAGE URL */}

                            <label>

                                Product Image URL

                                <input
                                    type="url"
                                    placeholder="https://example.com/shoes.jpg"
                                    value={form.image_url}
                                    onChange={e =>
                                        updateForm("image_url", e.target.value)
                                    }
                                />

                                <small>
                                    Paste a direct image link to preview
                                    your product.
                                </small>

                            </label>

                            {/* IMAGE PREVIEW */}

                            <div className="sa-image-preview">

                                <h3>Product Image Preview</h3>

                                {form.image_url &&
                                    validImageUrl(form.image_url) &&
                                    !imageError ? (

                                    <img
                                        src={form.image_url}
                                        alt="Product preview"
                                        onError={() => setImageError(true)}
                                        style={{
                                            width: "100%",
                                            height: "210px",
                                            objectFit: "contain",
                                            borderRadius: "10px"
                                        }}
                                    />

                                ) : (

                                    <div className="sa-image-placeholder">

                                        {imageError
                                            ? "Unable to load image. Check the URL."
                                            : "Your product image will appear here."}

                                    </div>

                                )}

                            </div>

                            {/* SAVE PRODUCT */}

                            <button
                                type="submit"
                                disabled={busy}
                            >

                                {busy
                                    ? "Saving..."
                                    : form.id
                                        ? "Update Product"
                                        : "Save Product"}

                            </button>

                            <button
                                type="button"
                                onClick={clearForm}
                            >
                                Clear Form
                            </button>

                        </form>

                        {/* PRODUCT LIST */}

                        <h2>Product List</h2>

                        <div className="sa-table">

                            <table>

                                <thead>

                                    <tr>
                                        <th>Image</th>
                                        <th>Product</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Stock</th>
                                        <th>Sizes</th>
                                        <th>Actions</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {products.map(product => (

                                        <tr key={product.id}>

                                            <td>

                                                <div className="sa-thumbnail">

                                                    {product.image_url ? (

                                                        <img
                                                            src={product.image_url}
                                                            alt={product.name}
                                                            loading="lazy"
                                                        />

                                                    ) : (

                                                        <span>No Image</span>

                                                    )}

                                                </div>

                                            </td>

                                            <td>{product.name}</td>

                                            <td>{product.category}</td>

                                            <td>{money(product.price)}</td>

                                            <td>

                                                <span
                                                    className={
                                                        Number(product.stock) === 0
                                                            ? "sa-out"
                                                            : Number(product.stock) <= 5
                                                                ? "sa-low"
                                                                : "sa-in"
                                                    }
                                                >
                                                    {product.stock}
                                                </span>

                                            </td>

                                            <td>

                                                {product.sizes?.length
                                                    ? product.sizes.join(", ")
                                                    : "Not set"}

                                            </td>

                                            <td>

                                                <button
                                                    disabled={busy}
                                                    onClick={() =>
                                                        editProduct(product)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    disabled={busy}
                                                    className="sa-delete"
                                                    onClick={() =>
                                                        remove(product.id)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                            {products.length === 0 && (
                                <p>No products found.</p>
                            )}

                        </div>

                    </>
                )}

                {/* INVENTORY */}

                {tab === "Inventory" && (
                    <>

                        <div className="sa-stats">

                            <article>
                                Total Stock
                                <strong>{totalStock}</strong>
                            </article>

                            <article>
                                Low Stock Products
                                <strong>{lowStock.length}</strong>
                            </article>

                            <article>

                                Out of Stock

                                <strong>

                                    {products.filter(
                                        p => Number(p.stock) === 0
                                    ).length}

                                </strong>

                            </article>

                        </div>

                        <div className="sa-table">

                            <table>

                                <thead>

                                    <tr>
                                        <th>Product</th>
                                        <th>Category</th>
                                        <th>Stock</th>
                                        <th>Available Sizes</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {products.map(product => (

                                        <tr key={product.id}>

                                            <td>{product.name}</td>

                                            <td>{product.category}</td>

                                            <td>{product.stock}</td>

                                            <td>
                                                {product.sizes?.join(", ") ||
                                                    "Not set"}
                                            </td>

                                            <td>

                                                <span
                                                    className={
                                                        Number(product.stock) === 0
                                                            ? "sa-out"
                                                            : Number(product.stock) <= 5
                                                                ? "sa-low"
                                                                : "sa-in"
                                                    }
                                                >

                                                    {Number(product.stock) === 0
                                                        ? "Out of Stock"
                                                        : Number(product.stock) <= 5
                                                            ? "Low Stock"
                                                            : "In Stock"}

                                                </span>

                                            </td>

                                            <td>

                                                <button
                                                    onClick={() =>
                                                        editProduct(product)
                                                    }
                                                >
                                                    Update Stock
                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </>
                )}

                {/* ORDER MANAGEMENT */}

                {tab === "Orders" && (

                    <div className="sa-table">

                        <table>

                            <thead>

                                <tr>
                                    <th>Order</th>
                                    <th>Customer</th>
                                    <th>Total</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>

                            </thead>

                            <tbody>

                                {orders.map(order => (

                                    <tr key={order.id}>

                                        <td>
                                            {String(order.id).slice(0, 8)}
                                        </td>

                                        <td>

                                            {customers.find(
                                                c => c.id === order.user_id
                                            )?.email || order.user_id}

                                        </td>

                                        <td>{money(order.total)}</td>

                                        <td>

                                            {order.payment_method}

                                            {" / "}

                                            {order.payment_status}

                                        </td>

                                        <td>{order.status}</td>

                                        <td>

                                            {[
                                                "pending",
                                                "confirmed",
                                                "shipped"
                                            ].includes(order.status) && (

                                                    <button
                                                        disabled={
                                                            busy ||
                                                            (
                                                                order.status === "pending" &&
                                                                order.payment_method !== "cod" &&
                                                                order.payment_status !== "paid"
                                                            )
                                                        }
                                                        onClick={() => advance(order)}
                                                    >
                                                        {order.status === "pending" &&
                                                            order.payment_method === "maya" &&
                                                            order.payment_status !== "paid"
                                                            ? "Awaiting Payment"
                                                            : {
                                                                pending: "Confirm",
                                                                confirmed: "Ship",
                                                                shipped: "Deliver"
                                                            }[order.status]}
                                                    </button>
                                                )}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                        {orders.length === 0 && (
                            <p>No orders yet.</p>
                        )}

                    </div>

                )}

                {/* CUSTOMER MANAGEMENT */}

                {tab === "Customers" && (
                    <>

                        <h2>Registered Customers</h2>

                        <div className="sa-stats">

                            <article>

                                Total Customers

                                <strong>{customers.length}</strong>

                            </article>

                        </div>

                        <div className="sa-table">

                            <table>

                                <thead>

                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Registered</th>
                                        <th>Last Login</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {customers.map(customer => (

                                        <tr key={customer.id}>

                                            <td>
                                                {customer.full_name || "—"}
                                            </td>

                                            <td>{customer.email}</td>

                                            <td>

                                                {customer.created_at
                                                    ? new Date(
                                                        customer.created_at
                                                    ).toLocaleString()
                                                    : "—"}

                                            </td>

                                            <td>

                                                {customer.last_sign_in_at
                                                    ? new Date(
                                                        customer.last_sign_in_at
                                                    ).toLocaleString()
                                                    : "Never"}

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                            {customers.length === 0 && (
                                <p>No registered customers found.</p>
                            )}

                        </div>

                    </>
                )}

                {/* SALES REPORT */}

                {tab === "Sales" && (
                    <>

                        <h2>Sales Report</h2>

                        <div className="sa-stats">

                            <article>

                                Delivered Order Value

                                <strong>{money(totalSales)}</strong>

                            </article>

                            <article>

                                Completed Orders

                                <strong>
                                    {deliveredOrders.length}
                                </strong>

                            </article>

                            <article>

                                Pending Orders

                                <strong>
                                    {pendingOrders.length}
                                </strong>

                            </article>

                        </div>

                        <div className="sa-table">

                            <table>

                                <thead>

                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Total</th>
                                        <th>Date Ordered</th>
                                        <th>Status</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {deliveredOrders.map(order => (

                                        <tr key={order.id}>

                                            <td>
                                                {String(order.id).slice(0, 8)}
                                            </td>

                                            <td>

                                                {customers.find(
                                                    c => c.id === order.user_id
                                                )?.email || order.user_id}

                                            </td>

                                            <td>{money(order.total)}</td>

                                            <td>

                                                {order.created_at
                                                    ? new Date(
                                                        order.created_at
                                                    ).toLocaleDateString()
                                                    : "—"}

                                            </td>

                                            <td>

                                                <span className="sa-in">
                                                    Delivered
                                                </span>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                            {deliveredOrders.length === 0 && (
                                <p>No completed orders yet.</p>
                            )}

                        </div>

                    </>
                )}

            </main>

        </div>
    );
}