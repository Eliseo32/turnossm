import React from 'react';

const InputField = ({ id, type, placeholder, icon: Icon }) => (
  <div className="relative">
    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
      <Icon className="w-5 h-5 text-gray-400" />
    </div>
    <input
      type={type}
      id={id}
      name={id}
      className="w-full py-3 pl-10 pr-4 text-gray-700 bg-gray-100 border-2 border-transparent rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
      placeholder={placeholder}
      required
    />
  </div>
);
export default InputField;