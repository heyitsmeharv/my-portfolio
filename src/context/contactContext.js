import { createContext } from "react";

/* contactSource is null while the contact dialog is closed, otherwise the name
   of the button that opened it ("about" or "navbar"). */
export const ContactContext = createContext({
  contactSource: null,
  setContactSource: () => {},
});
