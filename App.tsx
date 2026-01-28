import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import SolutionView from './components/SolutionView';
import { solveHomework } from './services/geminiService';
import { HomeworkSolution } from './types';
// @ts-ignore
import * as XLSX from 'xlsx';

const App: React.FC = () => {
  const [solution, setSolution] = useState<HomeworkSolution | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setLoading(true);
    setError(null);
    setSolution(null);

    try {
      // Handle Excel files
      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
         const reader = new FileReader();
         reader.onload = async (e) => {
           try {
             const data = new Uint8Array(e.target?.result as ArrayBuffer);
             const workbook = XLSX.read(data, { type: 'array' });
             // Get first sheet
             const firstSheetName = workbook.SheetNames[0];
             const worksheet = workbook.Sheets[firstSheetName];
             // Convert to CSV text
             const textData = XLSX.utils.sheet_to_csv(worksheet);
             
             if (!textData || textData.trim().length === 0) {
                throw new Error("Файл Excel пуст или не читается.");
             }

             const result = await solveHomework({ 
                textData: `Название файла: ${file.name}\n\nСодержимое:\n${textData}`, 
                mimeType: 'text/plain' 
             });
             setSolution(result);
           } catch (err) {
             console.error(err);
             setError("Ошибка при чтении Excel файла. Проверьте формат.");
           } finally {
             setLoading(false);
           }
         };
         reader.readAsArrayBuffer(file);
         return;
      }

      // Handle Images/PDF
      const reader = new FileReader();
      reader.onload = async () => {
        const base64String = reader.result as string;
        // Remove data URL prefix (e.g., "data:application/pdf;base64,")
        const base64Content = base64String.split(',')[1];
        
        try {
          const result = await solveHomework({ 
            base64Data: base64Content, 
            mimeType: file.type 
          });
          setSolution(result);
        } catch (err) {
            console.error(err);
            setError("Произошла ошибка при обработке файла. Попробуйте еще раз.");
        } finally {
            setLoading(false);
        }
      };
      
      reader.onerror = () => {
        setError("Ошибка чтения файла");
        setLoading(false);
      };

      reader.readAsDataURL(file);

    } catch (e) {
      console.error(e);
      setError("Неизвестная ошибка");
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
      setSolution(null);
      setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-white shadow-sm border-b border-stone-200 no-print">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center text-white font-serif text-xl font-bold">
                П
             </div>
             <h1 className="text-xl font-bold text-stone-800 tracking-tight">Помощник Повара</h1>
          </div>
          <div className="text-sm text-stone-500">
            Для мамы ❤️
          </div>
        </div>
      </nav>

      <main className="flex-grow container mx-auto px-4 py-8 flex flex-col items-center">
        
        {!solution && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8 w-full max-w-5xl">
                <div className="text-center max-w-lg space-y-4">
                    <h2 className="text-3xl font-serif font-bold text-stone-800">
                        Автоматическое решение домашних заданий
                    </h2>
                    <p className="text-stone-600 text-lg">
                        Загрузи фото, PDF или Excel с заданием. Если таблица пустая — я заполню её сам по сборнику рецептур.
                    </p>
                </div>
                
                <div className="w-full max-w-xl">
                    <FileUpload onFileSelect={handleFileSelect} isLoading={loading} />
                </div>
                
                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg max-w-xl w-full text-center">
                        {error}
                    </div>
                )}

                 <div className="grid grid-cols-2 gap-4 text-sm text-stone-400">
                    <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                        <span>Заполнение карт</span>
                    </div>
                    <div className="flex items-center space-x-2">
                         <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                        <span>Решение тестов</span>
                    </div>
                </div>
            </div>
        )}

        {loading && !solution && (
             <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
                <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin mb-4"></div>
                <h3 className="text-xl font-serif text-stone-700 animate-pulse">Думаю над рецептом...</h3>
                <p className="text-stone-500 mt-2">Я рассчитываю граммовки (это может занять 30 сек)</p>
             </div>
        )}

        {solution && (
            <div className="w-full flex flex-col items-center animate-fade-in-up">
                <div className="w-full max-w-[210mm] flex justify-between items-center mb-6 no-print">
                     <button 
                        onClick={handleReset}
                        className="flex items-center text-stone-500 hover:text-orange-600 transition-colors"
                    >
                        <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        Назад
                    </button>

                    <button 
                        onClick={handlePrint}
                        className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2.5 rounded hover:bg-blue-700 transition-all shadow-md"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                        <span>Печать / Скачать PDF</span>
                    </button>
                </div>

                <SolutionView solution={solution} />
                
                <p className="no-print text-stone-400 mt-4 text-sm">
                    Совет: Проверьте цифры перед печатью.
                </p>
            </div>
        )}

      </main>
      
      <footer className="py-6 text-center text-stone-400 text-sm no-print">
        &copy; {new Date().getFullYear()} Помощник Повара
      </footer>
    </div>
  );
};

export default App;