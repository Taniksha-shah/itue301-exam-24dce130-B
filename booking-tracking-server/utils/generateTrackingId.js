// "SP" + timestamp + 3 random digits, e.g. SP1765180000000427
module.exports = () => {
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
  return `SP${Date.now()}${random}`;
};
