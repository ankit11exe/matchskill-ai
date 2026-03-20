import styled from 'styled-components';

const SearchBar = ({ value, onChange, onKeyDown, onSearch }) => {
  return (
    <StyledWrapper>
      <div className="box-input">
        <div className="border">
          <input
            type="text"
            name="text"
            className="input"
            placeholder="Paste job URL — LinkedIn, Naukri, Indeed..."
            value={value}
            onChange={onChange}
            onKeyDown={onKeyDown}
            autoComplete="off"
          />
          <button className="search-btn" onClick={onSearch} type="button">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </div>
      </div>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  width: 100%;
  max-width: 600px;
  position: relative; 
  z-index: 10;
  isolation: isolate;

  .box-input {
    position: relative;
    width: 100%;
  }

  .border {
    background-image: linear-gradient(
      to right bottom,
      #e300ff,
      #ff00aa,
      #ff5956,
      #ffb900,
      #fffe00
    );
    box-shadow:
      -25px -10px 30px -5px rgba(225, 0, 255, 0.4),
      25px -10px 30px -5px rgba(255, 0, 212, 0.4),
      25px 10px 30px -5px rgba(255, 174, 0, 0.3),
      -25px 10px 30px -5px rgba(255, 230, 0, 0.3);
    padding: 2px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    width: 100%;
  }

  .input {
    background-color: #0e0e0e;
    flex: 1;
    width: 100%;
    height: 52px;
    padding: 0 12px 0 18px;
    font-size: 15px;
    font-family: 'Inter', sans-serif;
    border: none;
    color: white;
    outline: none;
    overflow: hidden;
    border-radius: 4px 0 0 4px;
    caret-color: #a78bfa;
    min-width: 0;
  }

  .input::placeholder {
    color: #6b6570;
    transition: all 0.5s ease-in, transform 0.2s ease-in 0.6s;
  }

  .input:focus::placeholder {
    opacity: 0;
    transform: translateX(10px);
  }

  .search-btn {
    height: 52px;
    width: 52px;
    flex-shrink: 0;
    background: linear-gradient(135deg, #5227ff, #cf30aa);
    border: none;
    border-radius: 0 4px 4px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: opacity 0.2s;
  }

  .search-btn:hover {
    opacity: 0.85;
  }

  .box-input::after,
  .box-input::before {
    content: "";
    width: 130px;
    height: 30px;
    position: absolute;
    z-index: -1;
  }

  .box-input::after {
    bottom: 0;
    right: 0;
  }

  .box-input::before {
    top: 0;
    left: 0;
  }

  @media (max-width: 480px) {
    .input {
      font-size: 13px;
      height: 46px;
    }
    .search-btn {
      height: 46px;
      width: 46px;
    }
  }
`;

export default SearchBar;