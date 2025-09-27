import React, { createContext, useEffect, useState } from "react";
import all_product from "../Components/Assets/all_product";
import axios from "axios";

export const ShopContext = createContext(null);

// Default cart shape
const getDefaultCart = () => {
  let cart = {};
  for (let index = 1; index <= all_product.length; index++) {
    cart[index] = 0;
  }
  return cart;
};

const ShopContextProvider = (props) => {
  const [cartItems, setCartItems] = useState(getDefaultCart());
  const [userId, setUserId] = useState(null); // Replace this with actual auth logic

  // Load cart for logged-in user
  useEffect(() => {
    if (userId) {
      axios
        .get(`http://localhost:5000/api/cart/${userId}`)
        .then((res) => {
          if (res.data && res.data.cart) {
            setCartItems(res.data.cart);
          }
        })
        .catch((err) => console.error("Error fetching cart:", err));
    }
  }, [userId]);

  // Save cart to backend when it changes
  useEffect(() => {
    if (userId) {
      axios
        .post(`http://localhost:5000/api/cart/${userId}`, { cart: cartItems })
        .catch((err) => console.error("Error saving cart:", err));
    }
  }, [cartItems, userId]);

  const addToCart = (itemId) => {
    setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] + 1 }));
  };

  const removeFromCart = (itemId) => {
    setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] - 1 }));
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        const itemInfo = all_product.find((product) => product.id === Number(item));
        if (itemInfo) {
          totalAmount += itemInfo.new_price * cartItems[item];
        }
      }
    }
    return totalAmount;
  };

  const getTotalCartItems = () => {
    let totalItems = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        totalItems += cartItems[item];
      }
    }
    return totalItems;
  };

  const contextValue = {
    all_product,
    cartItems,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    getTotalCartItems,
    setUserId, // To allow auth flow to update the user ID
  };

  return (
    <ShopContext.Provider value={contextValue}>
      {props.children}
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;
