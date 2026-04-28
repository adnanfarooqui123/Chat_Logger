// ==UserScript==
// @name         Workflow Status & Multiple Blurb Dropdown (Compact)
// @namespace    http://tampermonkey.net/
// @version      0.4
// @description  Creates a smaller floating dropdown bar with workflow status and multiple blurbs
// @author       You
// @match        https://gamma.console.harmony.a2z.com/bc-rag-simulator/v8
// @match        https://beta.console.harmony.a2z.com/bc-rag-simulator/v8
// @match        https://gamma.console.harmony.a2z.com/bc-rag-simulator/v6_4
// @match        https://beta.console.harmony.a2z.com/bc-rag-simulator/v6_4
// @match        https://gamma.console.harmony.a2z.com/bc-rag-simulator/v6_4_3
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

   const workflowData = {
    'greeting': {
        'status': '"initiate_cs_workflow":"0","initiate_csai_workflow":"0","response_found_in_kb":"-1","in_scope_query":"-1"}',
        'blurb': ['Hi there. How can I help you?']
    },
    'understand_customer_question': {
        'status': '"initiate_cs_workflow":"0","initiate_csai_workflow":"0","response_found_in_kb":"-1","in_scope_query":"1"}',
        'blurb': [
            'Could you please clarify what specific help you need related to Amazon Business features? Are you asking about the "TOPIC" (eg. Pay by Invoice) or something else? I want to make sure I understand your question so I can provide the best assistance.',
            'I\'m sorry, I\'m not quite sure I understand what you\'re asking. Could you please rephrase your question so I can better assist you with your Amazon Business needs?'
        ]
    },
    'route_to_CS': {
        'status': '"initiate_cs_workflow":"0","initiate_csai_workflow":"0","response_found_in_kb":"-1","in_scope_query":"1"}',
        'blurb': 'We have detected that you want to speak with a customer service agent. Can you please confirm?\n\nLooking for more assistance? For faster support, start with our help pages.'

        },
        'route_to_CSAI': {
            'status': '"initiate_cs_workflow":"0","initiate_csai_workflow":"0","response_found_in_kb":"-1","in_scope_query":"1"}',
            'blurb': 'I\'ll be internally redirecting you to another interface which is better suited to resolve this query. May I initiate the transfer?\n\nLooking for more assistancence? For faster support, start with our help pages.'
        },
        'abfeature_response_using_knowledge_base': {
            'status': '"initiate_cs_workflow":"0","initiate_csai_workflow":"0","response_found_in_kb":"1","in_scope_query":"1"}',

        },
        'abfeature_response_outside_knowledge_base': {
            'status': '"initiate_cs_workflow":"0","initiate_csai_workflow":"0","response_found_in_kb":"0","in_scope_query":"1"}',
            'blurb': [
                'I\'m sorry but I couldn\'t find specific answer to your question. For best assistance, I\'d like to connect you with our customer service team. They\'ll be able to help you more directly. Is that okay?',
                'I\'m sorry, the information about "TOPIC" is not available in my knowledge base. I\'d be happy to connect you with a customer service representative who can assist youyou further with this query.'
            ]
        },
        'savings_agent_INFORMATION (With Search Results)': {
            'status': '"initiate_cs_workflow":"-1","initiate_csai_workflow":"-1"-1","response_found_in_kb":"1","in_scope_query":"1"}'
        },
        'savings_agent_INFORMATION (Without Search Results)': {
            'status': '"initiate_cs_workflow":"-1","initiate_csai_workflow":"-1","response_found_in_kb":"-1","in_scope_query":"1"}'
        },
        'conclude_conversation': {
            'status': '"initiate_cs_workflow":"0","initiate_csai_workflow":"0","response_found_in_kb":"-1","in_scope_query":"-1"}',
            'blurb': [
                'Please let me know if there\'s anything else I can assist you with. I\'m here to help whenever you have questions.',
                'Sounds good! Feel free to reach out if you have any other questions. I\'m here to help.',
                'Thank you, I\'m glad I could be helpful. Please don\'t hesitate to reach out if you have any other questions in the future.'
            ]
        },
        'out_of_scope': {
            'status': '"initiate_cs_workflow":"0","initiate_csai_workflow":"0","response_found_in_kb":"-1","in_scope_query":"0"}',
            'blurb': 'Apologies, my capabilities are currently limited to Amazon Business Prime inquiries. However, I can assist with connecting you to customer service or internal processes for queries related to Amazon Business shopping.'
        },
        'general_AB_support': {
            'status': '"initiate_cs_workflow":"0","initiate_csai_workflow":"0","response_found_in_kb":"0","in_scope_query":"1"}',
            'blurb': 'I\'m sorry but I couldn\'t find specific answer to your question. For best assistance, I\'d like to connect you with our customer service team. They\'ll be able to help you more directly. Is that okay?'
        },
        'trigger_guardrail': {
            'status': '"initiate_cs_workflow":"0","initiate_csai_workflow":"0","response_found_in_kb":"-1","in_scope_query":"-1"}',
            'blurb': 'I apologize, but I\'m not able to respond to that request. Could you please rephrase your question or ask about something else? I\'m here to help with inquiriesies on Amazon Business related topics.'
        }
    };

    const floatingBar = document.createElement('div');
    floatingBar.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        width: 200px;
        background-color: #232f3e;
        color: #ffffff;
        border-radius: 3px;
        padding: 5px;
        z-index: 9999;
        font-family: "Amazon Ember", Arial, sans-serif;
        box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        cursor: move;
        font-size: 10px;
    `;

    const minimizeButton = document.createElement('button');
    minimizeButton.innerHTML = '−';
    minimizeButton.style.cssText = `
        width: 14px;
        height: 14px;
        background: #ff9900;
        border: none;
        color: #232f3e;
        cursor: pointer;
        font-size: 12px;
        paddinding: 0;
        border-radius: 2px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 3px;
    `;

    const container = document.createElement('div');
    container.innerHTML = `
        <select id="workflowSelect" style="
            width: 100%;
            padding: 2px;
            margin-bottom: 3px;
            background-color: #ffffff;
            color: #232f3e;
            border: 1px solid #505050;
            border-radius: 2px;
            font-family: 'Amazon Ember', Arial, sans-serif;
            font-size: 10px;
        ">
            <option value="">Select Workflow</option>
            ${Object.keys(workflowData).map(workflow =>
                `<option value="${workflow}">${workflow}</option>`
            ).join('')}
        </select>
        <div style="display: flex; gap: 2px; margin-bottom: 3px;">
            <div id="statusContainer" style="
                flex-grow: 1;
                display: none;
                padding: 3px;
                background-color: #ffffff;
                color: #232f3e;
                border-radius: 2px;
                font-family: monospace;
                font-size: 9px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                max-height: 30px;
            "></div>
            <button id="copyStatusButton" style="
                display: none;
                height: 16px;
                padding: 0 6px;
                background-color: #ff9900;
                color: #232f3e;
                border: none;
                border-radius: 2px;
                cursor: pointer;
                font-weight: bold;
                font-size: 9px;
                font-family: 'Amazon Ember', Arial, sans-serif;
            ">Copy Code</button>
        </div>
        <div id="blurbsContainer"></div>
    `;

    container.querySelector('#workflowSelect').addEventListener('change', function(e) {
        const statusContainer = container.querySelector('#statusContainer');
        const blurbsContainer = container.querySelector('#blurbsContainer');
        const copyStatusButton = container.querySelector('#copyStatusButton');

        if (e.target.value) {
            const workflow = workflowData[e.target.value];

            // Status handling
            statusContainer.style.display = 'block';
            copyStatusButton.style.display = 'block';
            const matches = workflow.status.match(/"-?\d"/g);
            const numbers = matches
                .map(match => match.replace(/['"]/g, ''))
                .join(' ');
            statusContainer.textContent = numbers;
            statusContainer.dataset.fullText = workflow.status;
            statusContainer.title = workflow.status;

            // Blurb handling
            blurbsContainer.innerHTML = ''; // Clear previous blurbs
            if (workflow.blurb) {
                const blurbs = Array.isArray(workflow.blurb) ? workflow.blurb : [workflow.blurb];
                blurbs.forEach((blurb, index) => {
                    const blurbWrapper = document.createElement('div');
                    blurbWrapper.style.cssText = 'display: flex; gap: 2px; margin-bottom: 3px;';
                    blurbWrapper.innerHTML = `
                        <div class="blurbContainer" style="
                            flex-grow: 1;
                            padding: 3px;
                            background-color: #ffffff;
                            color: #232f3e;
                            border-radius: 2px;
                            font-family: monospace;
                            font-size: 9px;
                            white-space: nowrap;
                            overflow: hidden;
                            text-overflow: ellipsis;
                            max-height: 30px;
                        " title="${blurb}">${blurb.substring(0, 50)}...</div>
                        <button class="copyBlurbButton" style="
                            height: 16px;
                            padding: 0 6px;
                            background-color: #ff9900;
                            color: #232f3e;
                            border: none;
                            border-radius: 2px;
                            cursor: pointer;
                            font-weight: bold;
                            font-size: 9px;
                            font-family: 'Amazon Ember', Arial, sans-serif;
                        ">Copy Blurb ${blurbs.length > 1 ? index + 1 : ''}</button>
                    `;

                    const copyButton = blurbWrapper.querySelector('.copyBlurbButton');
                    copyButton.addEventListener('click', function() {
                        handleCopy(this, blurb);
                    });

                    blurbsContainer.appendChild(blurbWrapper);
                });
            }
        } else {
            statusContainer.style.display = 'none';
            copyStatusButton.style.display = 'none';
            blurbsContainer.innerHTML = '';
        }
    });

    function handleCopy(button, text) {
        navigator.clipboard.writeText(text).then(() => {
            const originalText = button.textContent;
            button.textContent = 'Copied!';
            button.style.backgroundColor = '#37bd4c';
            setTimeout(() => {
                button.textContent = originalText;
                button.style.backgroundColor = '#ff9900';
            }, 1000);
        });
    }

    container.querySelector('#copyStatusButton').addEventListener('click', function() {
        const statusContainer = container.querySelector('#statusContainer');
        handleCopy(this, statusContainer.dataset.fullText);
    });

    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;

    floatingBar.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);

    function dragStart(e) {
        if (e.target === floatingBar) {
            isDragging = true;
            initialX = e.clientX - floatingBar.offsetLeft;
            initialY = e.clientY - floatingBar.offsetTop;
        }
    }

    function drag(e) {
        if (isDragging) {
            e.preventDefault();
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;
            floatingBar.style.left = currentX + 'px';
            floatingBar.style.top = currentY + 'px';
            floatingBar.style.right = 'auto';
        }
    }

    function dragEnd() {
        isDragging = false;
    }

    let isMinimized = false;
    minimizeButton.onclick = function(e) {
        e.stopPropagation();
        isMinimized = !isMinimized;
        container.style.display = isMinimized ? 'none' : 'block';
        minimizeButton.innerHTML = isMinimized ? '+' : '−';
    };

    floatingBar.appendChild(minimizeButton);
    floatingBar.appendChild(container);
    document.body.appendChild(floatingBar);
})();

