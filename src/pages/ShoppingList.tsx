import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NavigationBar } from "@/components/dashboard/NavigationBar";
import { PageHeader } from "@/components/dashboard/PageHeader";
import {
  Plus,
  Trash2,
  ShoppingCart,
  ClipboardList,
  Copy,
  Check,
  X,
  Loader2,
  ChefHat,
} from "lucide-react";
import {
  ShoppingItem,
  loadList,
  saveList,
  mergeIngredients,
  groupByCategory,
  itemFromIngredient,
  toPlainText,
} from "@/lib/shopping-list";

interface RecipeLite {
  id: string;
  title: string;
  ingredients: string[];
}

export default function ShoppingList() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [newItem, setNewItem] = useState("");

  // Recipe picker state
  const [pickerOpen, setPickerOpen] = useState(false);
  const [recipes, setRecipes] = useState<RecipeLite[]>([]);
  const [loadingRecipes, setLoadingRecipes] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const userId = user?.id as string | undefined;

  // Gate behind auth like the other app screens, but wait for the auth check
  // to finish so a direct page load doesn't bounce to /auth mid-hydration.
  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  // Load the persisted list once we know who the user is.
  useEffect(() => {
    setItems(loadList(userId));
    setHydrated(true);
  }, [userId]);

  // Persist on every change (after the initial hydrate).
  useEffect(() => {
    if (hydrated) saveList(items, userId);
  }, [items, userId, hydrated]);

  const grouped = useMemo(() => groupByCategory(items), [items]);
  const total = items.length;
  const done = items.filter((i) => i.checked).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  const toggle = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const addCustom = useCallback(() => {
    const text = newItem.trim();
    if (!text) return;
    setItems((prev) => mergeIngredients(prev, [text]));
    setNewItem("");
  }, [newItem]);

  const clearChecked = useCallback(() => {
    setItems((prev) => prev.filter((i) => !i.checked));
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
  }, []);

  const copyList = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(toPlainText(items));
      toast({ title: "Copied", description: "Shopping list copied to clipboard." });
    } catch {
      toast({
        title: "Couldn't copy",
        description: "Your browser blocked clipboard access.",
        variant: "destructive",
      });
    }
  }, [items, toast]);

  const openPicker = useCallback(async () => {
    setPickerOpen(true);
    setSelected(new Set());
    setLoadingRecipes(true);
    try {
      const { data, error } = await supabase
        .from("recipes")
        .select("id, title, ingredients")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setRecipes((data as RecipeLite[]) || []);
    } catch (e) {
      console.error("Failed to load recipes for shopping list", e);
      toast({
        title: "Error",
        description: "Couldn't load your recipes.",
        variant: "destructive",
      });
    } finally {
      setLoadingRecipes(false);
    }
  }, [toast]);

  const toggleSelected = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const addSelectedRecipes = useCallback(() => {
    const chosen = recipes.filter((r) => selected.has(r.id));
    if (chosen.length === 0) return;
    let next = items;
    for (const r of chosen) {
      next = mergeIngredients(next, r.ingredients || [], r.title);
    }
    const added = next.length - items.length;
    setItems(next);
    setPickerOpen(false);
    toast({
      title: "Added to list",
      description:
        added > 0
          ? `${added} new item${added === 1 ? "" : "s"} from ${chosen.length} recipe${
              chosen.length === 1 ? "" : "s"
            }.`
          : "Everything was already on your list.",
    });
  }, [recipes, selected, items, toast]);

  return (
    <div className="bg-background min-h-screen pb-24">
      <PageHeader title="Shopping List" />

      <div className="px-6 space-y-6">
        {/* Progress + primary actions */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <ShoppingCart className="h-4 w-4 text-primary" />
              {total === 0 ? (
                <span>Your list is empty</span>
              ) : (
                <span>
                  {done} of {total} in the cart
                </span>
              )}
            </div>
            <span className="text-sm text-muted-foreground">{pct}%</span>
          </div>
          <Progress value={pct} className="h-2" />

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button onClick={openPicker} className="flex items-center gap-2">
              <ChefHat className="h-4 w-4" />
              From recipes
            </Button>
            <Button
              variant="outline"
              onClick={copyList}
              disabled={total === 0}
              className="flex items-center gap-2"
            >
              <Copy className="h-4 w-4" />
              Copy list
            </Button>
          </div>
        </div>

        {/* Add a custom item */}
        <div className="flex items-center gap-2">
          <Input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addCustom();
            }}
            placeholder="Add an item (e.g. 2 lemons)"
            aria-label="Add a shopping list item"
          />
          <Button
            size="icon"
            onClick={addCustom}
            disabled={!newItem.trim()}
            aria-label="Add item"
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>

        {/* The list */}
        {total === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <div className="bg-muted/50 p-8 rounded-full mb-4">
              <ClipboardList className="h-12 w-12 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold">Nothing to buy yet</h2>
            <p className="text-muted-foreground mt-2 max-w-xs">
              Pull the ingredients from your saved recipes, or type items in
              above. We'll sort everything into aisles for you.
            </p>
            <Button onClick={openPicker} className="mt-6 flex items-center gap-2">
              <ChefHat className="h-4 w-4" />
              Build from recipes
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {grouped.map((group) => (
              <div key={group.category}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    {group.category}
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    {group.items.filter((i) => i.checked).length}/
                    {group.items.length}
                  </span>
                </div>
                <div className="rounded-xl border border-border bg-card divide-y divide-border">
                  {group.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 px-4 py-3"
                    >
                      <Checkbox
                        checked={item.checked}
                        onCheckedChange={() => toggle(item.id)}
                        aria-label={`Mark ${item.label} as bought`}
                      />
                      <button
                        onClick={() => toggle(item.id)}
                        className="flex-1 text-left"
                      >
                        <span
                          className={
                            item.checked
                              ? "line-through text-muted-foreground"
                              : ""
                          }
                        >
                          {item.label}
                        </span>
                        {item.fromRecipes.length > 0 && (
                          <span className="block text-xs text-muted-foreground truncate">
                            {item.fromRecipes.join(", ")}
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.label}`}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Bulk actions */}
            <div className="flex items-center gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={clearChecked}
                disabled={done === 0}
                className="flex items-center gap-2"
              >
                <Check className="h-4 w-4" />
                Clear checked
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAll}
                className="flex items-center gap-2 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
                Clear all
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Recipe picker dialog */}
      <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[85vh] flex flex-col p-0">
          <DialogHeader className="p-6 pb-3">
            <DialogTitle>Add from recipes</DialogTitle>
            <DialogDescription>
              Pick recipes and we'll fold their ingredients into your list,
              skipping anything you already have.
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="flex-1 max-h-[50vh] px-6">
            {loadingRecipes ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : recipes.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground">
                <p>No saved recipes yet.</p>
                <Button
                  variant="link"
                  onClick={() => {
                    setPickerOpen(false);
                    navigate("/recipes");
                  }}
                >
                  Create a recipe first
                </Button>
              </div>
            ) : (
              <div className="space-y-2 pb-4">
                {recipes.map((r) => {
                  const isSel = selected.has(r.id);
                  return (
                    <button
                      key={r.id}
                      onClick={() => toggleSelected(r.id)}
                      className={`w-full flex items-center gap-3 rounded-lg border px-3 py-3 text-left transition-colors ${
                        isSel
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-muted/50"
                      }`}
                    >
                      <Checkbox checked={isSel} className="pointer-events-none" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{r.title}</div>
                        <div className="text-xs text-muted-foreground">
                          {(r.ingredients || []).length} ingredients
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </ScrollArea>

          <DialogFooter className="p-4 border-t">
            <Button variant="ghost" onClick={() => setPickerOpen(false)}>
              Cancel
            </Button>
            <Button onClick={addSelectedRecipes} disabled={selected.size === 0}>
              Add {selected.size > 0 ? `${selected.size} ` : ""}to list
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <NavigationBar />
    </div>
  );
}
