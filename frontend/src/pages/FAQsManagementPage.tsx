import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useGetFAQs, useAddFAQ, useUpdateFAQ, useDeleteFAQ } from '../hooks/useQueries';
import { FAQ } from '../backend';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { ArrowLeft, Loader2, Plus, Edit, Trash2, Save, X } from 'lucide-react';
import { toast } from 'sonner';

export default function FAQsManagementPage() {
  const { data: faqs = [], isLoading } = useGetFAQs();
  const addFAQ = useAddFAQ();
  const updateFAQ = useUpdateFAQ();
  const deleteFAQ = useDeleteFAQ();

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [formData, setFormData] = useState({
    question: '',
    answer: '',
    order: '',
  });

  const handleStartAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({ question: '', answer: '', order: '' });
  };

  const handleStartEdit = (faq: FAQ) => {
    setIsAdding(false);
    setEditingId(faq.id);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      order: faq.order.toString(),
    });
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({ question: '', answer: '', order: '' });
  };

  const handleSave = async () => {
    if (!formData.question.trim() || !formData.answer.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const order = formData.order ? BigInt(formData.order) : BigInt(Date.now());

      if (editingId !== null) {
        await updateFAQ.mutateAsync({
          id: editingId,
          question: formData.question.trim(),
          answer: formData.answer.trim(),
          order,
          questionES: '',
          answerES: '',
        });
        toast.success('FAQ updated successfully');
      } else {
        await addFAQ.mutateAsync({
          question: formData.question.trim(),
          answer: formData.answer.trim(),
          order,
          questionES: '',
          answerES: '',
        });
        toast.success('FAQ added successfully');
      }

      handleCancel();
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save FAQ');
    }
  };

  const handleDelete = async (id: bigint) => {
    if (confirm('Are you sure you want to delete this FAQ?')) {
      try {
        await deleteFAQ.mutateAsync(id);
        toast.success('FAQ deleted successfully');
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete FAQ');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Link to="/admin">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">FAQs Management</h1>
          <p className="text-muted-foreground">Manage frequently asked questions</p>
        </div>

        {(isAdding || editingId !== null) && (
          <Card>
            <CardHeader>
              <CardTitle>{editingId !== null ? 'Edit FAQ' : 'Add New FAQ'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="question">Question</Label>
                <Input
                  id="question"
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  placeholder="Enter the question"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="answer">Answer</Label>
                <Textarea
                  id="answer"
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  placeholder="Enter the answer"
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="order">Order (optional)</Label>
                <Input
                  id="order"
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                  placeholder="Display order"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleSave}
                  disabled={addFAQ.isPending || updateFAQ.isPending}
                >
                  {(addFAQ.isPending || updateFAQ.isPending) ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={handleCancel}>
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Existing FAQs</CardTitle>
                <CardDescription>View and manage your FAQs</CardDescription>
              </div>
              {!isAdding && editingId === null && (
                <Button onClick={handleStartAdd}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add FAQ
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {faqs.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No FAQs yet</p>
              ) : (
                faqs.map((faq) => (
                  <div key={faq.id.toString()} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold mb-2">{faq.question}</h3>
                        <p className="text-sm text-muted-foreground">{faq.answer}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStartEdit(faq)}
                          disabled={isAdding || editingId !== null}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(faq.id)}
                          disabled={deleteFAQ.isPending || isAdding || editingId !== null}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
