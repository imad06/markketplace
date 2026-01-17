const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // Au moins 6 caractères
  return password && password.length >= 6;
};

const validateRequired = (fields, data) => {
  const missingFields = [];
  
  fields.forEach(field => {
    if (!data[field] || data[field].toString().trim() === '') {
      missingFields.push(field);
    }
  });
  
  return {
    isValid: missingFields.length === 0,
    missingFields
  };
};

module.exports = {
  validateEmail,
  validatePassword,
  validateRequired
};