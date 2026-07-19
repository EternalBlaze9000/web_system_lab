## Goals

- Learn Linux

- Learn Git
1. initialize GIT
    git init (do this by going in to folder and then open the powershell or command prompt)
2. Check Git status
    git status
3. Tell Git to track the new file
    git add <fileName>
4. save the snapshot
    git commit -m "Snapshot_name"
4.1 <only for first time> - Author identity unknown
    • git config --global user.email "you@example.com" - email is parthakalita2003@gmail.com
    • git config --global user.name "Your Name" - name is EternalBlaze9000 <same name as github>

5. normal and regular commands:
    • git add
    • git commit
    • git status - (used to check if there is any file or file contents that is not yet saved)
    • git diff - (it is used to check what new changes added)

6. important to note:
    everytime i have to run 
        git add <filename>
    then, 
        git commit -m "nameOfSnapshot_iWantToSaveAs"
    without 'add' , 'commit' cannot be performed..

7. First time:
        git push -u origin main
    later:
        git push
    
8. Notice the sequence:

    • git add .
    • git commit -m "message"
    • git push

    Many beginners think: --> git push = save my work
        Not exactly.
    real meaning:
    • git commit → Save progress in Git on your computer
    • git push → Upload those saved commits to GitHub

- Learn networking
- Learn HTTP
- Learn web development
- Build projects

