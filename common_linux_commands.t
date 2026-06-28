linux philosophy :  "no news is good news"
    - i.e. if the command is successful, then no output is shown! output is shown only when the there is an error
    
significance of '.' and '..'
    pwd - home/parth/learning_linux/folder_1
    
    '.' used to show current working directory means 'folder_1'
         'ls .' : display the contents of current directory  same as 'ls'
         find .-name "*.txt" : start searching from my current directory, including all sub-directories. this will not search in the other folders from other directories
         
    '..' used to move one step up i.e. 'learning_linux'
        find ..-name "*.txt" : search in  home/parth/learning_linux/
        find ../.. : search in home/parth/
         
    
mkdir           : make directory. i.e. create a folder
cd <folderName> : to move into that folder
'cd '           : *cd with <space>* then drag the folder to the terminal. sortcut to change the destination
cd ..           :to move back 
touch           : used to create a file
xdg-open <fileName> : used to open the text file with whichever application is default for that file type ; x- graphics d-develpers g-group
nano <filename> : to open text file in nano 

cat <fileName>  : view the contents of the file in terminal
cat > 'fileName' : to create a file using 'cat' function.
    Ctrl+D to save and quit
    *it will overwrite the previous conents*
cat >> 'fileName' :  to create a file using 'cat' function.
    Ctrl+D to save and quit
    *it will NOT overwrite the previous conents*

cp <sourceFile> <destinationFile> : to copy contents

rename and move :
    mv <originalName> <newName> : rename a file
    mv <originalName> <location> : move to a location
    *note: 'mv' does not have separate rename and move, it ALWAYS moves to a destination*

rm <fileName>   : delete the file
rm -r <folder>  : delete the folder and its contents

 -ld ../trial_2     :  relative path 


find:
    find . -name "*.txt"        : current drectory and below
    find .. -name "*.txt"       : relative directory and below
    find ~/documents -name "*.txt"      : document folder
    find / -name "xyz.txt"      : entire system


head test_1.txt     : used to display first 10 lines

grep is test_1.txt  : find 'is' in a file named test_1.txt

---------- how to use vi ---------
note:  there are 2 modes
    normal mode for commands
    insert mode for typing texts
    
step 1:  press 'i' then press ENTER
    *not visible to users*
step 2: continue writing into the file

step 3: to save the file and quite
    press ESC then type ':wq' 

