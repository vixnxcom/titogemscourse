import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  X,
} from "lucide-react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = workerUrl;

function getPageLines(items) {
  const lines = [];
  let currentLine = "";

  items.forEach((item) => {
    const value = String(item.str || "").trim();
    if (!value) return;

    currentLine = `${currentLine}${currentLine ? " " : ""}${value}`;
    if (item.hasEOL) {
      lines.push(currentLine);
      currentLine = "";
    }
  });

  if (currentLine) lines.push(currentLine);
  return lines;
}

function splitLongText(text, maxCharacters = 200) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks = [];
  let current = "";

  words.forEach((word) => {
    const next = `${current}${current ? " " : ""}${word}`;
    if (current && next.length > maxCharacters) {
      chunks.push(current);
      current = word;
    } else {
      current = next;
    }
  });

  if (current) chunks.push(current);
  return chunks;
}

function buildLyricSlides(pageTexts) {
  const slides = [];

  pageTexts.forEach(({ pageNumber, text }) => {
    const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
    let current = "";

    sentences.forEach((sentence) => {
      const cleanSentence = sentence.replace(/\s+/g, " ").trim();
      if (!cleanSentence) return;

      if (cleanSentence.length > 200) {
        if (current) {
          slides.push({ pageNumber, text: current });
          current = "";
        }
        splitLongText(cleanSentence).forEach((chunk) => slides.push({ pageNumber, text: chunk }));
        return;
      }

      const next = `${current}${current ? " " : ""}${cleanSentence}`;
      if (current && next.length > 200) {
        slides.push({ pageNumber, text: current });
        current = cleanSentence;
      } else {
        current = next;
      }
    });

    if (current) slides.push({ pageNumber, text: current });
  });

  return slides;
}

function getWordRanges(text) {
  const ranges = [];
  const wordPattern = /\S+/g;
  let match;

  while ((match = wordPattern.exec(text))) {
    ranges.push({
      text: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  return ranges;
}

function LyricLesson({
  slides,
  voices,
  selectedVoice,
  onVoiceChange,
}) {
  const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [slideIndex, setSlideIndex] = useState(0);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState(0.95);
  const speechRef = useRef(null);

  const slide = slides[slideIndex];
  const wordRanges = useMemo(() => getWordRanges(slide?.text || ""), [slide?.text]);

  useEffect(() => {
    return () => {
      if (speechSupported) window.speechSynthesis.cancel();
    };
  }, [speechSupported]);

  function stopSpeech() {
    if (speechSupported) window.speechSynthesis.cancel();
    speechRef.current = null;
    setIsSpeaking(false);
    setIsPaused(false);
    setActiveWordIndex(-1);
  }

  function speakSlide(index) {
    if (!speechSupported || !slides[index]) return;

    window.speechSynthesis.cancel();
    const nextSlide = slides[index];
    const utterance = new SpeechSynthesisUtterance(nextSlide.text);
    const voice = voices.find((item) => item.voiceURI === selectedVoice);

    if (voice) utterance.voice = voice;
    utterance.rate = speechRate;
    utterance.pitch = 1;
    speechRef.current = utterance;
    setSlideIndex(index);
    setActiveWordIndex(-1);
    setIsSpeaking(true);
    setIsPaused(false);

    utterance.onboundary = (event) => {
      if (!event.name || !["word", "sentence"].includes(event.name) || typeof event.charIndex !== "number") return;
      const wordIndex = getWordRanges(nextSlide.text).findIndex(
        (range) => event.charIndex >= range.start && event.charIndex < range.end
      );
      if (wordIndex >= 0) setActiveWordIndex(wordIndex);
    };

    utterance.onend = () => {
      if (speechRef.current !== utterance) return;
      speechRef.current = null;
      setIsSpeaking(false);
      setIsPaused(false);
      setActiveWordIndex(-1);

      if (index < slides.length - 1) {
        const nextIndex = index + 1;
        window.setTimeout(() => speakSlide(nextIndex), 140);
      }
    };

    utterance.onerror = (event) => {
      if (event.error === "canceled" || event.error === "interrupted") return;
      stopSpeech();
    };

    window.speechSynthesis.speak(utterance);
  }

  function togglePlayback() {
    if (!speechSupported) return;

    if (isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }

    if (isSpeaking && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    speakSlide(slideIndex);
  }

  function chooseSlide(index) {
    stopSpeech();
    setSlideIndex(index);
  }

  function replaySlide() {
    speakSlide(slideIndex);
  }

  return (
    <div className="lyric-presentation">
      <article className="lyric-lesson-card" aria-live="polite">
        <div className="lyric-lesson-meta">
          <span>Lesson words</span>
          <span>Page {slide.pageNumber}</span>
        </div>
        <div className="lyric-text" aria-label={slide.text}>
          {wordRanges.map((word, index) => (
            <span
              key={`${word.start}-${word.end}`}
              className={index === activeWordIndex ? "lyric-word is-active" : "lyric-word"}
            >
              {word.text}{index < wordRanges.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
        <span className="lyric-voice-status">
          <Volume2 size={16} aria-hidden="true" />
          {speechSupported ? (isSpeaking ? (isPaused ? "Paused" : "Reading aloud") : "Ready to read") : "Voice playback unavailable in this browser"}
        </span>
        <p className="lyric-lesson-counter">Section {slideIndex + 1} of {slides.length}</p>
      </article>

      <section className="lyric-controls" aria-label="Listen and read controls">
        <div className="pdf-progress-track" aria-hidden="true">
          <span style={{ width: `${((slideIndex + 1) / slides.length) * 100}%` }} />
        </div>
        <div className="lyric-control-row">
          <button
            type="button"
            className="pdf-control-button"
            onClick={() => chooseSlide(Math.max(0, slideIndex - 1))}
            disabled={slideIndex === 0}
            title="Previous section"
          >
            <ChevronLeft size={18} aria-hidden="true" />
            <span>Previous</span>
          </button>
          <button
            type="button"
            className="pdf-play-button"
            onClick={togglePlayback}
            disabled={!speechSupported}
            title={isPaused ? "Resume reading" : isSpeaking ? "Pause reading" : "Read aloud"}
          >
            {isPaused || !isSpeaking ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
            <span>{isPaused ? "Resume" : isSpeaking ? "Pause" : "Play"}</span>
          </button>
          <button
            type="button"
            className="pdf-control-button"
            onClick={() => chooseSlide(Math.min(slides.length - 1, slideIndex + 1))}
            disabled={slideIndex === slides.length - 1}
            title="Next section"
          >
            <span>Next</span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="pdf-control-button"
            onClick={replaySlide}
            disabled={!speechSupported}
            title="Replay section"
          >
            <RotateCcw size={18} aria-hidden="true" />
            <span>Replay</span>
          </button>
          <label className="pdf-speed-control">
            <span>Voice speed</span>
            <select value={speechRate} onChange={(event) => setSpeechRate(Number(event.target.value))}>
              <option value="0.8">Slow</option>
              <option value="0.95">Normal</option>
              <option value="1.15">Fast</option>
            </select>
          </label>
          <label className="pdf-speed-control">
            <span>Voice</span>
            <select
              value={selectedVoice}
              onChange={(event) => onVoiceChange(event.target.value)}
              disabled={!voices.length}
            >
              {!voices.length ? <option value="">Device voice</option> : null}
              {voices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>
    </div>
  );
}

export default function PdfPresentation({
  week,
  material,
  url,
  allowDownload,
  onClose,
}) {
  const presentationRef = useRef(null);
  const [pdf, setPdf] = useState(null);
  const [textSlides, setTextSlides] = useState([]);
  const [textLoading, setTextLoading] = useState(true);
  const [textError, setTextError] = useState("");
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    let loadingTask;

    async function loadPdf() {
      setLoading(true);
      setError("");
      setTextError("");
      setTextSlides([]);
      setPdf(null);

      try {
        loadingTask = getDocument({ url, withCredentials: false });
        const loadedPdf = await loadingTask.promise;
        if (!mounted) {
          await loadedPdf.destroy();
          return;
        }
        setPdf(loadedPdf);
      } catch (loadError) {
        if (mounted) setError("This PDF could not be displayed. Please refresh and try again.");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadPdf();

    return () => {
      mounted = false;
      if (loadingTask) loadingTask.destroy();
    };
  }, [url]);

  useEffect(() => {
    if (!pdf) return undefined;
    let mounted = true;

    async function extractText() {
      setTextLoading(true);
      setTextError("");

      try {
        const pageTexts = [];
        for (let currentPage = 1; currentPage <= pdf.numPages; currentPage += 1) {
          const page = await pdf.getPage(currentPage);
          const content = await page.getTextContent();
          const lines = getPageLines(content.items);
          const text = lines.join(" ").replace(/\s+/g, " ").trim();
          if (text) pageTexts.push({ pageNumber: currentPage, text });
        }

        if (!mounted) return;
        const slides = buildLyricSlides(pageTexts);
        setTextSlides(slides);
        if (!slides.length) {
          setTextError("This PDF does not contain selectable text. Download the original PDF instead.");
        }
      } catch (textExtractionError) {
        if (mounted) {
          setTextError("The words could not be extracted from this PDF. Download the original PDF instead.");
        }
      } finally {
        if (mounted) setTextLoading(false);
      }
    }

    extractText();
    return () => {
      mounted = false;
    };
  }, [pdf]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return undefined;

    function loadVoices() {
      const availableVoices = window.speechSynthesis
        .getVoices()
        .filter((voice) => voice.lang?.toLowerCase().startsWith("en"))
        .sort((a, b) => {
          const rank = (voice) => {
            const name = `${voice.name} ${voice.voiceURI}`;
            if (/zira/i.test(name)) return 0;
            if (/microsoft/i.test(name)) return 1;
            if (/google/i.test(name)) return 2;
            return 3;
          };

          return rank(a) - rank(b) || a.name.localeCompare(b.name);
        });

      setVoices(availableVoices);
      setSelectedVoice((current) => {
        if (current && availableVoices.some((voice) => voice.voiceURI === current)) return current;
        return availableVoices.find((voice) => /zira/i.test(voice.name))?.voiceURI
          || availableVoices.find((voice) => /microsoft|natural|online/i.test(voice.name))?.voiceURI
          || availableVoices.find((voice) => /google/i.test(`${voice.name} ${voice.voiceURI}`))?.voiceURI
          || availableVoices[0]?.voiceURI
          || "";
      });
    }

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, []);

  function downloadPdf() {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.download = `week-${week.weekNumber}-lesson.pdf`;
    link.click();
  }

  return (
    <main
      ref={presentationRef}
      className="pdf-presentation"
      aria-labelledby="pdf-presentation-title"
    >
      <header className="pdf-presentation-header">
        <div className="pdf-presentation-heading">
          <span className="pdf-presentation-icon" aria-hidden="true">
            <FileText size={20} />
          </span>
          <div>
            <p className="eyebrow">Lesson presentation · Week {week.weekNumber}</p>
            <h1 id="pdf-presentation-title">{material.title}</h1>
          </div>
        </div>
        <div className="pdf-presentation-actions">
          {allowDownload ? (
            <button
              type="button"
              className="secondary-button pdf-download-button"
              onClick={downloadPdf}
              title="Download PDF"
            >
              <Download size={17} aria-hidden="true" />
              <span>Download</span>
            </button>
          ) : null}
          <button className="icon-button pdf-close-button" type="button" onClick={onClose} title="Close lesson">
            <X size={20} aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>
      </header>

      <section className="pdf-presentation-stage" aria-live="polite">
        {loading ? <p className="pdf-presentation-message">Preparing your lesson...</p> : null}
        {!loading && error ? <p className="pdf-presentation-message is-error">{error}</p> : null}
        {!loading && !error ? (
          textLoading ? (
            <p className="pdf-presentation-message">Preparing the lesson words...</p>
          ) : textSlides.length ? (
            <LyricLesson
              slides={textSlides}
              voices={voices}
              selectedVoice={selectedVoice}
              onVoiceChange={setSelectedVoice}
            />
          ) : (
            <p className="pdf-presentation-message is-error">{textError}</p>
          )
        ) : null}
      </section>
    </main>
  );
}
