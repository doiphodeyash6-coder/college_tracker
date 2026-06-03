import React, { createContext, useState, useEffect } from 'react';

export const CompareContext = createContext();

export const CompareProvider = ({ children }) => {
  const [compareList, setCompareList] = useState([]);

  // Load from local storage on startup for user convenience
  useEffect(() => {
    const saved = localStorage.getItem('compareList');
    if (saved) {
      try {
        setCompareList(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse compare list', e);
      }
    }
  }, []);

  const saveToStorage = (list) => {
    localStorage.setItem('compareList', JSON.stringify(list));
  };

  const addToCompare = (college) => {
    if (compareList.some((item) => item._id === college._id)) {
      return { success: false, message: 'College already in comparison' };
    }
    if (compareList.length >= 3) {
      return { success: false, message: 'You can compare a maximum of 3 colleges' };
    }
    const newList = [...compareList, college];
    setCompareList(newList);
    saveToStorage(newList);
    return { success: true };
  };

  const removeFromCompare = (collegeId) => {
    const newList = compareList.filter((item) => item._id !== collegeId);
    setCompareList(newList);
    saveToStorage(newList);
  };

  const toggleCompare = (college) => {
    if (compareList.some((item) => item._id === college._id)) {
      removeFromCompare(college._id);
      return { success: true, removed: true };
    } else {
      const res = addToCompare(college);
      return { ...res, removed: false };
    }
  };

  const clearCompare = () => {
    setCompareList([]);
    localStorage.removeItem('compareList');
  };

  const isInCompare = (collegeId) => {
    return compareList.some((item) => item._id === collegeId);
  };

  return (
    <CompareContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        toggleCompare,
        clearCompare,
        isInCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};
