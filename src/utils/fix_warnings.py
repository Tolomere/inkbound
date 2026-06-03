import os

workspace_root = r"C:\repos\inkbound"

def fix_warnings():
    # 1. rewards/index.ts
    path1 = os.path.join(workspace_root, "src", "data", "rewards", "index.ts")
    with open(path1, 'r', encoding='utf-8') as f:
        c1 = f.read()
    c1 = c1.replace("RewardTemplate, ", "")
    with open(path1, 'w', encoding='utf-8') as f:
        f.write(c1)
        
    # 2. QuestBoardPage.tsx
    path2 = os.path.join(workspace_root, "src", "renderer", "src", "pages", "QuestBoardPage.tsx")
    with open(path2, 'r', encoding='utf-8') as f:
        c2 = f.read()
    c2 = c2.replace(", Genre", "")
    with open(path2, 'w', encoding='utf-8') as f:
        f.write(c2)
        
    # 3. projectStore.ts
    path3 = os.path.join(workspace_root, "src", "store", "projectStore.ts")
    with open(path3, 'r', encoding='utf-8') as f:
        c3 = f.read()
    c3 = c3.replace(", StructureShift", "")
    with open(path3, 'w', encoding='utf-8') as f:
        f.write(c3)
        
    # 4. storyState.ts
    path4 = os.path.join(workspace_root, "src", "utils", "storyState.ts")
    with open(path4, 'r', encoding='utf-8') as f:
        c4 = f.read()
    c4 = c4.replace(", StructureShift", "")
    with open(path4, 'w', encoding='utf-8') as f:
        f.write(c4)

if __name__ == "__main__":
    fix_warnings()
    print("Cleaned up unused imports.")
