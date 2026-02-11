import React, { createContext, useContext, useState } from 'react';

type SearchContextType = {
  searchQuery: string;
  setSearchQuery: (text: string) => void;
};

const SearchContext = createContext<SearchContextType>({
  searchQuery: '',
  setSearchQuery: () => {},
});

export const SearchProvider = ({ children }: { children: React.ReactNode }) => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <SearchContext.Provider value={{ searchQuery, setSearchQuery }}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => useContext(SearchContext);

// 👇👇👇 ADD THIS LINE 👇👇👇
export default SearchProvider;
