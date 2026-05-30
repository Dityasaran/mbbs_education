#!/usr/bin/env python3
"""Replace Western patient names with Indian names in polyclinicPatients.ts"""
import re, random

# Indian names pool - realistic mix of Indian names from various regions
INDIAN_NAMES_MALE = [
    "Rajesh Kumar", "Arjun Mehta", "Suresh Patel", "Ravi Verma", "Sanjay Gupta",
    "Vikram Rao", "Mohammed Iqbal", "Farhan Sheikh", "Ramesh Babu", "Arun Nair",
    "Deepak Sharma", "Pradeep Singh", "Anand Krishnan", "Kiran Reddy", "Mohan Das",
    "Ganesh Iyer", "Rohit Malhotra", "Sunil Joshi", "Ajay Saxena", "Nikhil Kapoor",
    "Prakash Bose", "Vinod Tiwari", "Santosh Yadav", "Harish Pillai", "Dilip Ghosh",
    "Amit Mishra", "Naveen Choudhary", "Rakesh Agarwal", "Manish Dubey", "Pankaj Srivastava",
    "Ashok Pandey", "Vivek Chauhan", "Manoj Shukla", "Sachin Bansal", "Siddharth Mehrotra",
    "Aakash Tomar", "Neeraj Thakur", "Rohit Bhatia", "Alok Mittal", "Tushar Shah",
    "Girish Naik", "Yogesh Patil", "Mahesh Kadam", "Umesh Shinde", "Nilesh Jadhav",
    "Santosh Pawar", "Anil Desai", "Saurabh Deshpande", "Prasad Kulkarni", "Vaibhav Wagh",
    "Balakrishna Menon", "Rajeev Nambiar", "Sudhir Warrier", "Ajith Kumar", "Biju Thomas",
    "Sarath Chandran", "Manoj Kuriakose", "Philip Mathew", "George Abraham", "Shyam Das",
    "Ishaan Verma", "Rohan Kapoor", "Aarav Sharma", "Dev Patel", "Kabir Khan",
    "Yusuf Ali", "Imran Siddiqui", "Tariq Ansari", "Zafar Hussain", "Asif Khan"
]

INDIAN_NAMES_FEMALE = [
    "Priya Sharma", "Anita Reddy", "Kavitha Nair", "Meena Iyer", "Deepa Krishnan",
    "Sunita Singh", "Aisha Khan", "Leela Rani", "Shyamala Devi", "Anjali Gupta",
    "Rekha Patel", "Usha Verma", "Geetha Menon", "Lalitha Pillai", "Sudha Rao",
    "Radha Krishnamurthy", "Saranya Ramaswamy", "Divya Nair", "Swati Joshi", "Pooja Malhotra",
    "Nandini Sharma", "Vimala Subramaniam", "Padma Venkatesh", "Santhoshi Kumar", "Hema Devi",
    "Saraswathi Iyer", "Laxmi Bai", "Parvati Devi", "Sumitra Yadav", "Kamala Singh",
    "Asha Patel", "Ritu Agarwal", "Neha Saxena", "Monika Gupta", "Surbhi Kapoor",
    "Priti Mishra", "Rani Chaudhary", "Mala Dubey", "Poonam Srivastava", "Geeta Pandey",
    "Jyoti Chauhan", "Mamta Shukla", "Lata Bansal", "Shalini Mehrotra", "Vandana Tomar",
    "Nisha Thakur", "Seema Bhatia", "Alka Mittal", "Pinky Shah", "Rinky Das",
    "Chitra Naik", "Savita Patil", "Supriya Kadam", "Manisha Shinde", "Madhuri Jadhav",
    "Jaya Pawar", "Indu Desai", "Rohini Deshpande", "Varsha Kulkarni", "Smita Wagh",
    "Ambika Menon", "Sujata Nambiar", "Bindhu Warrier", "Sreeja Thomas", "Thankamani George",
    "Ananya Patel", "Shreya Verma", "Diya Gupta", "Ishita Kapoor", "Zara Khan",
    "Fatima Siddiqui", "Ruqaiya Ansari", "Nasrin Hussain", "Shabana Khan", "Mehreen Ali"
]

random.seed(42)  # deterministic

with open('/Users/ditya/mbbs_education/medkit-app/src/data/polyclinicPatients.ts', 'r') as f:
    content = f.read()

# Find all name patterns with context of gender
# Strategy: find each case block and replace name based on gender field
pattern = r"(name: ')([^']+)(')"

male_idx = 0
female_idx = 0

# Build a mapping by looking at each full case block
# We'll use a stateful replacement
lines = content.split('\n')
result_lines = []
i = 0
while i < len(lines):
    line = lines[i]
    if "    name: '" in line and re.search(r"    name: '[A-Z][a-z]+ [A-Z][a-z]+", line):
        # Check nearby lines for gender
        # Look forward up to 5 lines for gender
        gender = 'M'  # default
        for j in range(i+1, min(i+6, len(lines))):
            if "gender: 'F'" in lines[j]:
                gender = 'F'
                break
            elif "gender: 'M'" in lines[j]:
                gender = 'M'
                break
        
        if gender == 'F':
            new_name = INDIAN_NAMES_FEMALE[female_idx % len(INDIAN_NAMES_FEMALE)]
            female_idx += 1
        else:
            new_name = INDIAN_NAMES_MALE[male_idx % len(INDIAN_NAMES_MALE)]
            male_idx += 1
        
        new_line = re.sub(r"(    name: ')([^']+)(')", f"\\g<1>{new_name}\\g<3>", line)
        result_lines.append(new_line)
    else:
        result_lines.append(line)
    i += 1

new_content = '\n'.join(result_lines)

with open('/Users/ditya/mbbs_education/medkit-app/src/data/polyclinicPatients.ts', 'w') as f:
    f.write(new_content)

print(f"Done! Replaced names. Male: {male_idx}, Female: {female_idx}")
