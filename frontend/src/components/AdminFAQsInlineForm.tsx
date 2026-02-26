import { useState, useEffect, useRef } from 'react';
import { useAddFAQ, useUpdateFAQ } from '../hooks/useQueries';
import { FAQ } from '../backend';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

interface AdminFAQsInlineFormProps {
  editingFAQ?: FAQ | null;
  onEditComplete?: () => void;
}

export default function AdminFAQsInlineForm({ editingFAQ, onEditComplete }: AdminFAQsInlineFormProps) {
  const addFAQ = useAddFAQ();
  const updateFAQ = useUpdateFAQ();
  const formRef = useRef<HTMLDivElement>(null);

  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [questionES, setQuestionES] = useState('');
  const [answerES, setAnswerES] = useState('');

  const isEditMode = !!editingFAQ;

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link'],
      ['clean'],
    ],
  };

  useEffect(() => {
    if (editingFAQ) {
      setQuestion(editingFAQ.question);
      setAnswer(editingFAQ.answer);
      setQuestionES(editingFAQ.questionES || '');
      setAnswerES(editingFAQ.answerES || '');
    }
  }, [editingFAQ]);

  const handleSave = async () => {
    if (!question.trim() || !answer.trim()) {
      toast.error('Please fill in at least the English question and answer');
      return;
    }

    try {
      if (isEditMode && editingFAQ) {
        // Edit mode: pass the numeric ID to backend
        await updateFAQ.mutateAsync({
          id: editingFAQ.id,
          question: question.trim(),
          answer: answer.trim(),
          questionES: questionES.trim(),
          answerES: answerES.trim(),
          order: editingFAQ.order,
        });
        handleClear();
        if (onEditComplete) onEditComplete();
      } else {
        // Create mode: do not send ID, backend will auto-assign from nextFaqId
        await addFAQ.mutateAsync({
          question: question.trim(),
          answer: answer.trim(),
          questionES: questionES.trim(),
          answerES: answerES.trim(),
          order: BigInt(Date.now()),
        });
        handleClear();
      }
    } catch (error) {
      console.error('Save error:', error);
    }
  };

  const handleClear = () => {
    setQuestion('');
    setAnswer('');
    setQuestionES('');
    setAnswerES('');
    if (onEditComplete) onEditComplete();
  };

  const isPending = addFAQ.isPending || updateFAQ.isPending;

  return (
    <Card 
      ref={formRef}
      className={`mb-6 transition-all ${isEditMode ? 'border-4 border-blue-500 bg-blue-50/50' : ''}`}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>
            {isEditMode ? `Editing FAQ: ${editingFAQ?.question.replace(/<[^>]*>/g, '').substring(0, 50)}...` : 'Create New FAQ'}
          </CardTitle>
          {isEditMode && (
            <Button variant="ghost" size="sm" onClick={handleClear}>
              <X className="h-4 w-4 mr-1" />
              Cancel
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* English Content */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">English Content</h3>
              
              <div className="space-y-2">
                <Label>Question *</Label>
                <div className="h-48 overflow-hidden">
                  <ReactQuill
                    theme="snow"
                    value={question}
                    onChange={setQuestion}
                    className="h-full"
                    modules={quillModules}
                    style={{ height: '100%' }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Answer *</Label>
                <div className="h-48 overflow-hidden">
                  <ReactQuill
                    theme="snow"
                    value={answer}
                    onChange={setAnswer}
                    className="h-full"
                    modules={quillModules}
                    style={{ height: '100%' }}
                  />
                </div>
              </div>
            </div>

            {/* Spanish Content */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">Spanish Content</h3>
              
              <div className="space-y-2">
                <Label>Pregunta (Question)</Label>
                <div className="h-48 overflow-hidden">
                  <ReactQuill
                    theme="snow"
                    value={questionES}
                    onChange={setQuestionES}
                    className="h-full"
                    modules={quillModules}
                    style={{ height: '100%' }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Respuesta (Answer)</Label>
                <div className="h-48 overflow-hidden">
                  <ReactQuill
                    theme="snow"
                    value={answerES}
                    onChange={setAnswerES}
                    className="h-full"
                    modules={quillModules}
                    style={{ height: '100%' }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 border-t pt-4">
            <Button 
              onClick={handleSave} 
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditMode ? 'Updating...' : 'Saving...'}
                </>
              ) : (
                isEditMode ? 'Update FAQ' : 'Save FAQ'
              )}
            </Button>
            <Button 
              variant="ghost" 
              onClick={handleClear}
              disabled={isPending}
            >
              Cancel
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
