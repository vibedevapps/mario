// SVG Sprite 로더
(function() {
  // SVG sprite 파일 경로
  var spritePath = 'assets/icons/sprite.svg';
  var isLoaded = false;
  var isLoading = false;
  
  // file:// 프로토콜 감지
  function isFileProtocol() {
    return window.location.protocol === 'file:';
  }
  
  // HTML에 이미 인라인 SVG가 있는지 확인
  function checkInlineSVG() {
    var inlineSvg = document.getElementById('svg-sprite-container');
    if (inlineSvg && inlineSvg.querySelector('symbol')) {
      isLoaded = true;
      return true;
    }
    return false;
  }
  
  // SVG sprite를 로드하고 DOM에 추가
  function loadSVGSprite() {
    // 이미 로드되었거나 로딩 중이면 스킵
    if (isLoaded || isLoading) {
      return;
    }
    
    // body가 없으면 body가 생성될 때까지 대기
    function ensureBody() {
      if (!document.body) {
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', ensureBody);
        } else {
          setTimeout(ensureBody, 10);
        }
        return;
      }
      doLoad();
    }
    
    function doLoad() {
      // file:// 프로토콜이고 이미 인라인 SVG가 있으면 스킵
      if (isFileProtocol() && checkInlineSVG()) {
        isLoaded = true;
        isLoading = false;
        return;
      }
      
      isLoading = true;
      
      var container = document.getElementById('svg-sprite-container');
      var svgElement = null;
      
      // 컨테이너가 없으면 생성
      if (!container) {
        container = document.createElement('div');
        container.id = 'svg-sprite-container';
        container.style.display = 'none';
        document.body.insertBefore(container, document.body.firstChild);
      }
      
      // 기존 SVG 요소 찾기 또는 생성
      svgElement = container.querySelector('svg');
      if (!svgElement) {
        svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svgElement.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        svgElement.style.display = 'none';
        container.appendChild(svgElement);
      }
      
      // 이미 symbol이 있으면 스킵
      if (svgElement.querySelector('symbol')) {
        isLoaded = true;
        isLoading = false;
        return;
      }
      
      // file:// 프로토콜에서는 XMLHttpRequest가 작동하지 않으므로 스킵
      if (isFileProtocol()) {
        isLoading = false;
        // 인라인 SVG가 이미 있으면 사용
        if (checkInlineSVG()) {
          isLoaded = true;
        } else {
          console.warn('file:// 프로토콜에서는 SVG sprite 파일을 로드할 수 없습니다. HTML에 인라인 SVG를 포함해주세요.');
        }
        return;
      }
      
      // sprite.svg 파일 로드
      var xhr = new XMLHttpRequest();
      xhr.open('GET', spritePath, true);
      xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
          isLoading = false;
          if (xhr.status === 200) {
            // 로드된 SVG 내용을 파싱
            var parser = new DOMParser();
            var doc = parser.parseFromString(xhr.responseText, 'image/svg+xml');
            var loadedSvg = doc.querySelector('svg');
            
            if (loadedSvg) {
              // 모든 symbol 요소를 기존 SVG에 추가
              var symbols = loadedSvg.querySelectorAll('symbol');
              var addedCount = 0;
              
              symbols.forEach(function(symbol) {
                var symbolId = symbol.getAttribute('id');
                // 중복 체크: 같은 ID의 symbol이 없을 때만 추가
                if (!svgElement.querySelector('symbol[id="' + symbolId + '"]')) {
                  var clonedSymbol = symbol.cloneNode(true);
                  svgElement.appendChild(clonedSymbol);
                  addedCount++;
                }
              });
              
              if (addedCount > 0) {
                isLoaded = true;
              }
            }
          } else {
            // 로드 실패 시 재시도 (file:// 프로토콜이 아닐 때만)
            if (!isFileProtocol()) {
              console.warn('SVG sprite 로드 실패, 재시도 중...');
              setTimeout(function() {
                isLoaded = false;
                loadSVGSprite();
              }, 100);
            }
          }
        }
      };
      xhr.send();
    }
    
    ensureBody();
  }
  
  // 즉시 실행 시도 (head에서 실행되므로 body가 없을 수 있음)
  loadSVGSprite();
  
  // DOMContentLoaded 이벤트에서도 한 번 더 시도 (안전장치)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      if (!isLoaded) {
        isLoading = false;
        loadSVGSprite();
      }
    });
  }
})();

