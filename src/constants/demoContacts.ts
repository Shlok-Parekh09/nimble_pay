function profile(name: string, portrait: string) {
  return { name, picture: "/contact-portraits/" + portrait + ".jpg" };
}

export const primaryDemoContact = {
  ...profile("Devika Rao", "devika"),
  email: "recipient@example.test",
  phone: "01700000004",
};

export const demoWalletContacts = [
  primaryDemoContact,
  ...[
    profile("Ishan Mehta", "ishan"),
    profile("Mira Bhasin", "mira"),
    profile("Kabir Vora", "kabir"),
    profile("Tara Menon", "tara"),
    profile("Arjun Desai", "arjun"),
    profile("Naina Sethi", "naina"),
    profile("Neel Mathur", "neel"),
  ].map((contact, index) => ({
    ...contact,
    email: "contact-" + index + "@example.test",
    phone: "0170000001" + index,
  })),
];

export const demoPhoneContacts = [
  profile("Leena Iyer", "leena"),
  profile("Rohan Khatri", "rohan"),
  profile("Avni Shah", "avni"),
  profile("Vihaan Bose", "vihaan"),
  profile("Samira Dutt", "samira"),
  profile("Aditya Nair", "aditya"),
].map((contact, index) => ({
  ...contact,
  phone: String(101 + index).padStart(10, "0"),
}));

export const demoActivityContact = {
  ...profile("Aadi Sen", "aadi"),
  phone: "198",
};
